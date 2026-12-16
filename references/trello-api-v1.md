# Trello REST API v1 & Plan Schema Reference

## Plan JSON Schema

`scripts/trello.mjs` accepts a JSON plan with three top-level arrays:

```json
{
  "lists": [
    { "key": "todo", "name": "To Do", "pos": "bottom" }
  ],
  "labels": [
    { "key": "docs", "name": "Documentation", "color": "blue" }
  ],
  "cards": [
    {
      "listKey": "todo",
      "name": "Card title",
      "desc": "Markdown description supported by Trello",
      "due": "2026-12-20T18:00:00.000Z",
      "labelKeys": ["docs"],
      "checklists": [
        {
          "name": "Action Items",
          "items": ["First step", { "name": "Done step", "checked": true }]
        }
      ]
    }
  ]
}
```

### Supported Label Colors (`labels[].color`)
Trello REST API v1 supports:
`yellow`, `purple`, `blue`, `red`, `green`, `orange`, `black`, `sky`, `pink`, `lime` (plus `null` for uncolored).

### Deduplication Rules
- **Lists:** Matched case-insensitively by `name` against open lists on the board. Existing lists are reused.
- **Labels:** Matched by `name + color` against existing board labels.
- **Cards:** Skipped if a card with the same `name` (case-insensitive) already exists in that target list.

### Rate Limits & Retries
- Trello allows ~100 requests per 10 seconds per token (and 300 requests per 10 seconds per API key).
- `scripts/trello.mjs` automatically retries `HTTP 429` responses and `GET 5xx` errors, and never retries `POST` on `5xx`.
