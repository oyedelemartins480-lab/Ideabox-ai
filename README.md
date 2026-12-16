<div align="center">

<img src="docs/banner.svg" alt="IdeaBox" width="100%" />

**Turn a messy raw idea into a 3-milestone launch plan by talking it through with an AI mentor.**

<p>
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
</p>

</div>

<p align="center">
  <img src="docs/screenshots/dump-pad.png" alt="The Dump Pad: a calm writing area for dropping a raw idea" width="100%" />
</p>

## Why

Most ideas die in a notes app. You write one line, never come back to it, and never figure out what the first step would be. IdeaBox gives every idea a path: **dump** it without judgement, **refine** it by answering one sharp question at a time, then get a concrete **plan**.

## How it works

1. **Dump:** write the idea raw. Stuck? Tap a prompt (tech, cozy, writer, audio, local) for a nudge.
2. **Refine:** an AI mentor reads the idea and asks *exactly one* targeted question per turn: who it's for, what makes it unique, what success looks like in 30 days.
3. **Plan:** the conversation becomes a roadmap with a summary and three time-boxed milestones (validate → build → launch), each with three specific tasks. You can print it.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/my-ideas.png" alt="My Ideas workspace showing draft and strategy-ready ideas" /></td>
    <td width="50%"><img src="docs/screenshots/roadmap.png" alt="A generated roadmap with summary and Milestone 1 tasks" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Your ideas, each tagged draft or strategy-ready</sub></td>
    <td align="center"><sub>A generated milestone roadmap</sub></td>
  </tr>
</table>

## Under the hood

- **Server-side AI calls:** an Express server (`server.ts`) exposes `POST /api/refine` and `POST /api/generate-roadmap`, so the API key never reaches the browser.
- **Works with any OpenAI-compatible provider:** set a base URL, key and model (defaults to DeepSeek via `pc.0g.ai`).
- **Structured output with a safety net:** the roadmap prompt asks for strict JSON. The server strips stray code fences, parses the result, and falls back to a sensible default roadmap if the model returns something it can't parse, so the UI never breaks.
- **Prompt design:** the refine prompt forces one question per turn and short replies, so the conversation feels like a mentor, not a questionnaire.
- **Local-first:** accounts, ideas and roadmaps are saved in the browser's `localStorage`. There's a guest mode and a pre-loaded demo account.

```
server.ts               Express API + Vite middleware (dev) / static files (prod)
src/components/
  AuthScreen.tsx        sign in, sign up, guest mode
  DumpPad.tsx           raw idea capture + inspiration prompts
  RefineChat.tsx        one-question-at-a-time AI chat
  RoadmapView.tsx       summary + milestone timeline, printable
  MyIdeas.tsx           searchable idea workspace
src/utils/storage.ts    localStorage persistence
```

## Run locally

```bash
git clone https://github.com/oyedelemartins480-lab/Ideabox-ai.git
cd Ideabox-ai
npm install
cp .env.example .env.local
```

Set these in `.env.local`:

```dotenv
CUSTOM_AI_API_KEY=your-key
CUSTOM_AI_API_BASE=https://pc.0g.ai   # or any OpenAI-compatible endpoint
CUSTOM_AI_MODEL=deepseek-chat
```

```bash
npm run dev        # http://localhost:3000
npm run build && NODE_ENV=production npm start   # production build
```

> Accounts are stored in your browser for demo purposes. Don't reuse a real password.

## Roadmap

- [ ] Real authentication and a database instead of `localStorage`
- [ ] Share a roadmap with a public link
- [ ] Export roadmaps to Notion or Markdown
- [ ] Remove the unused `@google/genai` dependency

---

<div align="center">

Built by **[Martins Oyedele](https://github.com/oyedelemartins480-lab)** · Lagos, Nigeria

<img src="docs/footer.svg" width="100%" alt="" />

</div>
