#!/usr/bin/env node
/**
 * Zero-dependency Trello REST API v1 helper for the trello-flow skill.
 * Usage:
 *   node scripts/trello.mjs read --board <url_or_id>
 *   node scripts/trello.mjs apply --plan <plan.json> --board <url_or_id> [--dry-run]
 */
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function extractBoardId(input = '') {
  const match = input.match(/trello\.com\/b\/([^/?#]+)/i);
  return encodeURIComponent(decodeURIComponent(match ? match[1] : input.trim()));
}

export function createTrelloClient(apiKey, token, board) {
  const boardId = extractBoardId(board);
  const authParams = `key=${encodeURIComponent(apiKey)}&token=${encodeURIComponent(token)}`;

  async function api(method, path, body, attempt = 0) {
    const sep = path.includes('?') ? '&' : '?';
    const url = `https://api.trello.com/1${path}${sep}${authParams}`;
    const res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });

    const retryable = res.status === 429 || (method === 'GET' && res.status >= 500);
    if (retryable && attempt < 5) {
      const sec = Number(res.headers.get('retry-after')) || 2 ** attempt;
      await sleep(sec * 1000);
      return api(method, path, body, attempt + 1);
    }
    if (!res.ok) throw new Error(`Trello ${method} ${path} -> ${res.status}: ${await res.text()}`);
    return res.json();
  }

  async function readBoard() {
    const [lists, cards, labels] = await Promise.all([
      api('GET', `/boards/${boardId}/lists?cards=none&filter=open`),
      api('GET', `/boards/${boardId}/cards?filter=open&fields=name,idList,idLabels,due`),
      api('GET', `/boards/${boardId}/labels`),
    ]);
    return { boardId: decodeURIComponent(boardId), lists, cards, labels };
  }

  const createList = (name, pos = 'bottom') =>
    api('POST', '/lists', { name, idBoard: decodeURIComponent(boardId), pos });

  const createLabel = (name, color = 'blue') =>
    api('POST', '/labels', { name, color, idBoard: decodeURIComponent(boardId) });

  const createCard = (idList, { name, desc = '', due, idLabels = [], pos = 'bottom' }) =>
    api('POST', '/cards', {
      idList,
      name,
      desc,
      ...(due ? { due } : {}),
      ...(idLabels.length ? { idLabels } : {}),
      pos,
    });

  const createChecklist = (idCard, name) =>
    api('POST', '/checklists', { idCard, name });

  const addChecklistItem = (idChecklist, name, checked = false) =>
    api('POST', `/checklists/${idChecklist}/checkItems`, { name, checked });

  return { readBoard, createList, createLabel, createCard, createChecklist, addChecklistItem };
}

export function buildDryRunSummary(plan, existing = { lists: [], cards: [], labels: [] }) {
  const existingLists = new Map(existing.lists.map((l) => [l.name.trim().toLowerCase(), l]));
  const existingCards = new Set(existing.cards.map((c) => `${c.idList}::${c.name.trim().toLowerCase()}`));

  const listsToCreate = [];
  const listsReused = [];
  const cardsToCreate = [];
  const cardsSkipped = [];

  for (const list of plan.lists || []) {
    const found = existingLists.get(list.name.trim().toLowerCase());
    if (found) listsReused.push({ name: list.name, existingId: found.id });
    else listsToCreate.push({ name: list.name });
  }

  for (const card of plan.cards || []) {
    const targetList = (plan.lists || []).find((l) => l.key === card.listKey || l.name === card.listName);
    const existingList = targetList && existingLists.get(targetList.name.trim().toLowerCase());
    const dup = existingList && existingCards.has(`${existingList.id}::${card.name.trim().toLowerCase()}`);
    if (dup) cardsSkipped.push({ name: card.name, list: targetList.name });
    else cardsToCreate.push({ name: card.name, list: targetList?.name || card.listKey });
  }

  return { listsToCreate, listsReused, cardsToCreate, cardsSkipped };
}

async function applyPlan(trello, plan) {
  const current = await trello.readBoard();
  const listByName = new Map(current.lists.map((l) => [l.name.trim().toLowerCase(), l.id]));
  const labelByKey = new Map(current.labels.map((lb) => [`${(lb.name || '').trim().toLowerCase()}::${lb.color || ''}`, lb.id]));
  const existingCardSet = new Set(current.cards.map((c) => `${c.idList}::${c.name.trim().toLowerCase()}`));

  const listIds = {};
  for (const list of plan.lists || []) {
    const key = list.name.trim().toLowerCase();
    listIds[list.key || list.name] = listByName.get(key) || (await trello.createList(list.name, list.pos)).id;
  }

  const labelIds = {};
  for (const lb of plan.labels || []) {
    const lookup = `${(lb.name || '').trim().toLowerCase()}::${lb.color || ''}`;
    labelIds[lb.key || lb.name] = labelByKey.get(lookup) || (await trello.createLabel(lb.name, lb.color)).id;
  }

  let createdCards = 0;
  let skippedCards = 0;
  for (const card of plan.cards || []) {
    const idList = listIds[card.listKey || card.listName];
    if (!idList) continue;

    if (existingCardSet.has(`${idList}::${card.name.trim().toLowerCase()}`)) {
      skippedCards++;
      continue;
    }

    const cardLabelIds = (card.labelKeys || []).map((k) => labelIds[k]).filter(Boolean);
    const created = await trello.createCard(idList, {
      name: card.name,
      desc: card.desc || '',
      due: card.due,
      idLabels: cardLabelIds,
      pos: card.pos || 'bottom',
    });
    createdCards++;

    for (const cl of card.checklists || []) {
      const checklist = await trello.createChecklist(created.id, cl.name || 'Checklist');
      for (const item of cl.items || []) {
        const text = typeof item === 'string' ? item : item.name;
        const checked = typeof item === 'object' ? Boolean(item.checked) : false;
        await trello.addChecklistItem(checklist.id, text, checked);
      }
    }
  }

  return { createdCards, skippedCards };
}

async function main() {
  const { values: op, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      board: { type: 'string' },
      key: { type: 'string' },
      token: { type: 'string' },
      plan: { type: 'string' },
      'dry-run': { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });

  const cmd = positionals[0];
  if (op.help || !cmd || !['read', 'apply'].includes(cmd)) {
    console.log('Usage:\n  node scripts/trello.mjs read --board <url_or_id>\n  node scripts/trello.mjs apply --plan <plan.json> --board <url_or_id> [--dry-run]');
    return;
  }

  const apiKey = op.key || process.env.TRELLO_API_KEY;
  const token = op.token || process.env.TRELLO_TOKEN;
  const board = op.board || process.env.TRELLO_BOARD_ID;

  if (cmd === 'read') {
    if (!apiKey || !token || !board) throw new Error('TRELLO_API_KEY, TRELLO_TOKEN, and TRELLO_BOARD_ID/--board are required.');
    const state = await createTrelloClient(apiKey, token, board).readBoard();
    console.log(JSON.stringify(state, null, 2));
    return;
  }

  if (!op.plan) throw new Error('--plan <file.json> is required.');
  const plan = JSON.parse(await readFile(op.plan, 'utf8'));

  if (op['dry-run']) {
    const existing = apiKey && token && board ? await createTrelloClient(apiKey, token, board).readBoard() : { lists: [], cards: [], labels: [] };
    console.log(JSON.stringify(buildDryRunSummary(plan, existing), null, 2));
    return;
  }

  if (!apiKey || !token || !board) throw new Error('TRELLO_API_KEY, TRELLO_TOKEN, and TRELLO_BOARD_ID/--board are required.');
  const result = await applyPlan(createTrelloClient(apiKey, token, board), plan);
  console.log(JSON.stringify({ ok: true, ...result }, null, 2));
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('trello.mjs')) {
  main().catch((e) => {
    console.error('Error:', e.message);
    process.exitCode = 1;
  });
}
