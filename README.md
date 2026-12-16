# 📋 Trello Flow · Agent Skill

[🇺🇸 English](#english) | [🇪🇸 Español](#español)

---

<a name="english"></a>
## 🇺🇸 English

**Trello Flow** is a standalone, zero-dependency AI Agent *Skill* (compatible with Antigravity, Claude Code, Gemini CLI, Codex, and Cursor) that **helps you manage your Trello boards and organize documentation, study/meeting notes, action items, checklists, and project roadmaps** directly from plain text, Markdown files, or conversation context.

### ✨ Why Trello Flow?
- 🔑 **No extra AI API key required:** Your own AI agent acts as the brain—only your Trello API Key & Token are needed.
- 📦 **Zero `npm install`:** Built on pure Node.js 20+ using native `fetch` (or direct Trello REST API v1 calls).
- 🧹 **Duplicate-safe:** Inspects existing lists, labels, and cards on your board first so it reuses existing lists and skips duplicate cards.
- 🛡️ **Rate-limit resilient:** Automatically retries `HTTP 429` responses using `Retry-After` or exponential backoff, and never retries `POST` on `5xx`.

---

### 🚀 What Can It Do For You?
1. 📝 **Organize Documentation & Study/Meeting Notes**
   - Turn raw `.md` files, class notes, or meeting summaries into topic lists with cards containing Markdown descriptions.
2. ✅ **Build Actionable Task Lists & Checklists**
   - Extract action items into Trello cards with checklists, due dates, and color-coded labels.
3. 🗺️ **Structure Project Roadmaps**
   - Convert specs or backlogs into organized `Backlog` / `In Progress` / `Done` lists without duplicating existing cards.

---

### 📁 Project Structure

```text
trello-flow/
├── 📄 SKILL.md                   # Main agent instructions, workflow, and credential onboarding
├── ⚙️ scripts/
│   └── trello.mjs                # Zero-dependency Node.js CLI (read, apply, --dry-run)
├── 📚 references/
│   └── trello-api-v1.md          # Plan JSON schema, label colors, and Trello REST API v1 rules
├── 💡 examples/
│   ├── notes-and-tasks.json      # Example: meeting notes, docs, and checklists
│   └── project-roadmap.json      # Example: backlog roadmap with labels and acceptance criteria
├── 📥 INSTALLATION.md            # Cross-agent installation guide
├── 📝 CHANGELOG.md               # Version history
├── 📜 LICENSE                    # MIT License (Copyright © 2026 Jose Rivera)
└── 📖 README.md                  # Full documentation (English & Spanish)
```

---

### 🔗 Prerequisites & Trello API Links

1. 🔐 **Trello API Key & Token**:
   - 👉 Get your API Key & generate a Token: https://trello.com/power-ups/admin
   - 📘 Official Trello REST API Auth guide: https://developer.atlassian.com/cloud/trello/guides/rest-api/authorization/
2. 🖼️ **Trello Board URL or ID** (e.g., `https://trello.com/b/XXXXXXXX/board-name`):
   - 👉 Open your Trello boards: https://trello.com/
3. 🟢 **Node.js 20+** *(optional, required only if the agent executes `scripts/trello.mjs`)*.

> 💬 **Built-in Onboarding:** If `TRELLO_API_KEY`, `TRELLO_TOKEN`, or `TRELLO_BOARD_ID` are not set, the skill instructs the agent to ask you for them and share these exact links.

---

### 📥 Installation

See [INSTALLATION.md](./INSTALLATION.md) for all agents, or copy the `trello-flow` folder into:
- 📂 **Project-scoped:** `.agents/skills/trello-flow/` (or `.claude/skills/trello-flow/`, `.codex/skills/trello-flow/`)
- 🌍 **Global (Antigravity):** `~/.gemini/config/skills/trello-flow/` (Windows: `%USERPROFILE%\.gemini\config\skills\trello-flow\`)

---

### 🛠️ CLI Helper Reference (`scripts/trello.mjs`)

```bash
export TRELLO_API_KEY="your_api_key"
export TRELLO_TOKEN="your_token"
export TRELLO_BOARD_ID="https://trello.com/b/XXXXXXXX/board-name"

# 1. 🔍 Read existing lists, cards, and labels
node scripts/trello.mjs read --board "$TRELLO_BOARD_ID"

# 2. 🧪 Preview what will be created or reused (dry-run)
node scripts/trello.mjs apply --plan examples/notes-and-tasks.json --board "$TRELLO_BOARD_ID" --dry-run

# 3. 📋 Apply lists, labels, cards, and checklists to Trello
node scripts/trello.mjs apply --plan examples/notes-and-tasks.json --board "$TRELLO_BOARD_ID"
```

---

### 💬 Example Prompts

Once installed, ask your agent:
- *"Organize the meeting notes in `notes.md` onto my Trello board."*
- *"Read my Trello board and turn this project spec into Backlog cards with checklists."*
- *"Preview the changes first (`--dry-run`) before creating cards on Trello."*

---

### 🎨 Supported Elements & Label Colors

- **Lists (`lists[]`):** Matched case-insensitively by `name` (existing open lists are reused).
- **Cards (`cards[]`):** Title, Markdown `desc`, `due` (ISO-8601), `labelKeys`, and `checklists[]` (skipped if a card with the same name already exists in the target list).
- **Label Colors (`labels[].color`):** `yellow`, `purple`, `blue`, `red`, `green`, `orange`, `black`, `sky`, `pink`, `lime`.

---

### ⚠️ Limitations & Notes
- Duplicate detection compares card names case-insensitively within the target list.
- If execution fails partway through, already-created lists/cards remain on the board; re-running `apply` safely skips already-created items.
- Never commit `.env` files, API keys, or Trello tokens to version control.

### 📜 License
MIT License — Copyright © 2026 **Jose Rivera**. See [LICENSE](./LICENSE).

---
---

<a name="español"></a>
## 🇪🇸 Español

**Trello Flow** es una *Skill* independiente y sin dependencias para agentes de IA (compatible con Antigravity, Claude Code, Gemini CLI, Codex y Cursor) que **te ayuda con tus tableros de Trello y a organizar documentación, apuntes, minutas de reunión, listas de tareas, checklists y roadmaps** directamente desde texto, archivos Markdown o el contexto de tu conversación.

### ✨ ¿Por qué usar Trello Flow?
- 🔑 **Sin claves de IA adicionales:** Tu propio agente de IA actúa como el cerebro; solo necesitas tu API Key y Token de Trello.
- 📦 **Cero `npm install`:** Funciona con Node.js 20+ puro usando `fetch` nativo (o llamadas directas a la API REST v1 de Trello).
- 🧹 **Sin duplicados:** Inspecciona las listas, etiquetas y tarjetas actuales del tablero para reutilizar listas existentes y omitir tarjetas duplicadas.
- 🛡️ **Resistente a límites de tasa:** Reintenta automáticamente errores `HTTP 429` respetando `Retry-After` o usando *backoff* exponencial, y nunca reintenta `POST` ante errores `5xx`.

---

### 🚀 ¿Qué puede hacer por ti?
1. 📝 **Organizar documentación y apuntes**
   - Convierte archivos `.md`, apuntes de clase o resúmenes de reuniones en listas temáticas con tarjetas en Markdown.
2. ✅ **Crear tareas y checklists accionables**
   - Extrae pendientes en tarjetas de Trello con checklists, fechas límite y etiquetas de colores.
3. 🗺️ **Estructurar roadmaps de proyecto**
   - Convierte especificaciones o backlogs en listas organizadas (`Backlog` / `En progreso` / `Hecho`) sin duplicar tarjetas existentes.

---

### 📁 Estructura del proyecto

```text
trello-flow/
├── 📄 SKILL.md                   # Instrucciones principales, flujo de trabajo y onboarding de credenciales
├── ⚙️ scripts/
│   └── trello.mjs                # CLI en Node.js puro sin dependencias (read, apply, --dry-run)
├── 📚 references/
│   └── trello-api-v1.md          # Esquema JSON del plan, colores de etiquetas y reglas API v1
├── 💡 examples/
│   ├── notes-and-tasks.json      # Ejemplo: apuntes de reunión, documentación y checklists
│   └── project-roadmap.json      # Ejemplo: roadmap con etiquetas y criterios de aceptación
├── 📥 INSTALLATION.md            # Guía de instalación multi-agente
├── 📝 CHANGELOG.md               # Historial de versiones
├── 📜 LICENSE                    # Licencia MIT (Copyright © 2026 Jose Rivera)
└── 📖 README.md                  # Documentación completa (Inglés y Español)
```

---

### 🔗 Requisitos previos y enlaces de la API de Trello

1. 🔐 **API Key y Token de Trello**:
   - 👉 Obtener API Key y generar Token: https://trello.com/power-ups/admin
   - 📘 Guía oficial de autorización REST API de Trello: https://developer.atlassian.com/cloud/trello/guides/rest-api/authorization/
2. 🖼️ **URL o ID de tu tablero de Trello** (ej. `https://trello.com/b/XXXXXXXX/nombre-tablero`):
   - 👉 Abrir tus tableros de Trello: https://trello.com/
3. 🟢 **Node.js 20+** *(opcional, solo necesario si el agente ejecuta `scripts/trello.mjs`)*.

> 💬 **Onboarding integrado:** Si no tienes configurados `TRELLO_API_KEY`, `TRELLO_TOKEN` o `TRELLO_BOARD_ID`, la skill indica al agente que te los pida entregándote estos enlaces directos.

---

### 📥 Instalación

Consulta [INSTALLATION.md](./INSTALLATION.md) para ver todos los agentes, o copia la carpeta `trello-flow` en:
- 📂 **Por proyecto:** `.agents/skills/trello-flow/` (o `.claude/skills/trello-flow/`, `.codex/skills/trello-flow/`)
- 🌍 **Global (Antigravity):** `~/.gemini/config/skills/trello-flow/` (Windows: `%USERPROFILE%\.gemini\config\skills\trello-flow\`)

---

### 🛠️ Referencia del CLI (`scripts/trello.mjs`)

```bash
export TRELLO_API_KEY="tu_api_key"
export TRELLO_TOKEN="tu_token"
export TRELLO_BOARD_ID="https://trello.com/b/XXXXXXXX/nombre-tablero"

# 1. 🔍 Leer listas, tarjetas y etiquetas existentes
node scripts/trello.mjs read --board "$TRELLO_BOARD_ID"

# 2. 🧪 Previsualizar qué se creará o reutilizará (dry-run)
node scripts/trello.mjs apply --plan examples/notes-and-tasks.json --board "$TRELLO_BOARD_ID" --dry-run

# 3. 📋 Aplicar listas, etiquetas, tarjetas y checklists en Trello
node scripts/trello.mjs apply --plan examples/notes-and-tasks.json --board "$TRELLO_BOARD_ID"
```

---

### 💬 Ejemplos de uso (Prompts)

Una vez instalada, pídele a tu agente cosas como:
- *"Organiza los apuntes de `reunion.md` en mi tablero de Trello."*
- *"Lee mi tablero de Trello y convierte esta especificación en tarjetas con checklists."*
- *"Previsualiza los cambios primero (`--dry-run`) antes de crear tarjetas en Trello."*

---

### 🎨 Elementos soportados y colores de etiquetas

- **Listas (`lists[]`):** Se comparan por nombre (sin distinguir mayúsculas); si ya existe una lista abierta, se reutiliza.
- **Tarjetas (`cards[]`):** Título, descripción en Markdown (`desc`), fecha límite (`due` en ISO-8601), `labelKeys` y `checklists[]` (se omiten si ya existe una tarjeta con el mismo nombre en esa lista).
- **Colores de etiquetas (`labels[].color`):** `yellow`, `purple`, `blue`, `red`, `green`, `orange`, `black`, `sky`, `pink`, `lime`.

---

### ⚠️ Limitaciones y notas
- La detección de duplicados compara el nombre de la tarjeta (sin distinguir mayúsculas) dentro de la lista destino.
- Si el proceso falla a la mitad, las listas o tarjetas ya creadas permanecen en el tablero; al volver a ejecutar `apply`, las ya existentes se omiten sin duplicarse.
- Nunca subas archivos `.env`, API keys ni tokens de Trello a tu repositorio.

### 📜 Licencia
Licencia MIT — Copyright © 2026 **Jose Rivera**. Ver [LICENSE](./LICENSE).
