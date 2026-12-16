# Installation / Instalación (`trello-flow`)

## Antigravity / Gemini CLI
Copy the full skill folder (`SKILL.md`, `scripts/`, `references/`, `examples/`) into:
- **Project-scoped:** `.agents/skills/trello-flow/`
- **Global (Windows):** `%USERPROFILE%\.gemini\config\skills\trello-flow\`
- **Global (macOS/Linux):** `~/.gemini/config/skills/trello-flow/`

## Claude Code / Codex / Cursor
Copy the skill folder into your agent's skills directory:
- **Claude Code:** `.claude/skills/trello-flow/` or `~/.claude/skills/trello-flow/`
- **Codex:** `.codex/skills/trello-flow/` or `~/.codex/skills/trello-flow/`

## Trello Credentials Setup
1. Go to [Trello Power-Ups Admin](https://trello.com/power-ups/admin) to get your **API Key** and generate a **Token**.
2. Export your environment variables (or provide them when asked by your agent):
   ```bash
   export TRELLO_API_KEY="your_api_key"
   export TRELLO_TOKEN="your_token"
   export TRELLO_BOARD_ID="https://trello.com/b/XXXXXXXX/board-name"
   ```
3. *(Optional)* Node.js 20+ is only needed if the agent runs `scripts/trello.mjs` (zero `npm install` required).
