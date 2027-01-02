<p align="center">
  <img src="web/src/assets/elber.png" alt="Elber" width="140">
</p>

<h1 align="center">Elber</h1>

<p align="center">A personal, Jarvis-like assistant: a chat with Claude that learns new skills over time.</p>

<p align="center">
  <img src="docs/screenshot.png" alt="Elber answering in the chat with a weather card" width="720">
</p>

## What it is

Elber is a learning project for building AI agents. You talk to it on the web or in its iPhone app. Behind the chat is a Claude agent that answers in real time and can use a growing set of *skills*: tools for real things like the weather, your notes or this repository's issues.

It is built for my own use. The backend runs on an AWS EC2 instance behind [Caddy](https://caddyserver.com) for HTTPS, the web is deployed on [Vercel](https://vercel.com), and the app is distributed through TestFlight only.

## What it can do

The web and the app do the same things, with the same account and data.

After signing in you land on a dashboard with a card for each section, showing how your day goes there: your latest chats, whether you've talked to the diary today, and today's workout with your streak.

- **Chat with streaming answers**, and conversation history (rename, delete). The interface is in Spanish, and Elber answers in whatever language you write in.
- **Search the web and read pages**, citing its sources inline.
- **Weather**: current conditions, the next hours and days, and official alerts, shown as a card. Without a place, it uses your device's location.
- **Long-term memory** in an [Obsidian](https://obsidian.md) vault, all plain Markdown:
  - a profile of what it knows about you, which it reads before every answer;
  - a to-do list;
  - notes for ideas and projects, linked to each other.
- **Diary**: a separate section where Elber asks about your day, one question at a time, and, once you approve its summary, saves it as that day's entry in `Elber/Diario/` of the vault (mood, topics and people included). The regular chat has no access to it.
- **Voice calls**: tap the phone in the chat (or the diary) and talk. The browser (or the phone, in the app) turns your voice into text, and Elber answers out loud with an [Amazon Polly](https://aws.amazon.com/polly/) voice, a sentence at a time as the answer streams in. The conversation stays in the chat.
- **Bug reports**: tell Elber about a bug in Elber. It asks what it needs to know, one question at a time, shows you a draft, and opens a GitHub issue once you approve it.
- **Training coach**: in the chat, Elber learns your goal, level, schedule, equipment and injuries, prepares a training plan (routines in rotation, with sets, reps, weights and rest) and adjusts it with you. It shows plans as a card. On the training page you start the prepared plan, edit or close plans, mark the days you trained, log body measurements (with a monthly reminder), and follow your weekly streak and progress charts. Elber only reads your progress: tracking happens on the page.

## Stack

| | |
|---|---|
| **Backend** (`backEnd/`) | Node 24, TypeScript, Express 5, Socket.IO, [Claude Agent SDK](https://docs.claude.com/en/api/agent-sdk/overview), Firebase Admin (Auth + Firestore), Zod, Vitest |
| **Web** (`web/`) | React 19, Vite, React Router 7, Firebase Auth, socket.io-client |
| **Mobile** (`mobile/`) | React Native, Expo, Expo Router, Firebase Auth, socket.io-client, Jest |

These are three independent npm projects.

## Architecture

```
web (React, Vercel) ─────┐
                         ├──Socket.IO /chat, /diary──▶ chat module ──▶ Claude agent
mobile (Expo, iPhone) ───┤                                               │
                         │                                               └─ MCP server "elber" ──▶ skills: weather, memory,
                         │                                                                         bugs, journal, training
                         └──REST /api/v1──▶ users, chat history, voice, training
```

- **Modular monolith.** The backend is split into modules (`chat`, `users`, `notifications`, `voice`, `training`). Each one follows clean architecture (`domain` → `application` → `infrastructure` / `presentation`). Modules never import each other: they talk through an event bus, or, when one needs an answer, through a port that the app wires to another module's public API (the training skill reaches the `training` module this way). [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) enforces these rules in CI.
- **Sections.** The chat and the diary are two sections of the same chat module, each with its own Socket.IO namespace, Firestore collection, prompt and skills. They share no data: the diary's privacy comes from that construction, not from prompts.
- **Skills are plugins of the chat.** Each skill (`weather`, `memory`, `bugs`, `journal`, `training`) exports its tools through a small, framework-agnostic contract. The chat serves them to the agent through an in-process MCP server. A tool can ask the device for its location, or show a *widget* (the weather card, the issue card, the training plan) that the web and the app render next to the answer.
- **A locked-down agent.** The agent only has web search, web fetch and Elber's own tools. It has no shell and no file access, and it ignores any local Claude configuration.
- **Real-time chat.** Answers, tool steps, sources and widgets stream over Socket.IO, authenticated with a Firebase ID token. Conversations are stored in Firestore.
- **Two clients, one backend.** The app talks to the same API and sockets as the web. It copies the web's types and logic instead of sharing a package, so a change to one has to be ported to the other.

## Running it locally

You need Node 24 (see `.nvmrc`) and:

- a **Firebase** project with Authentication (email/password) and Firestore, plus a service account key;
- a **Google Workspace** account to send email (password resets), via the service account with domain-wide delegation;
- an **Anthropic** API key;
- an **OpenWeather** API key (One Call 3.0);
- an **Obsidian** vault folder for the memory;
- an **AWS** IAM user allowed only `polly:SynthesizeSpeech`, for the voice in calls;
- a fine-grained **GitHub** token with *Issues: read and write* on the repository, for bug reports.

```bash
# Backend: http://localhost:3000
cd backEnd
cp .env.example .env   # fill it in: it is validated at startup
npm install
npm run dev
```

```bash
# Web: http://localhost:5173
cd web
cp .env.example .env.local   # Firebase web config and the API URL
npm install
npm run dev
```

To work on the chat UI without the backend, set `VITE_CHAT_MOCK=true` in `web/.env.local`. The chat then answers with a canned demo.

### Mobile app

The app needs its own development build (not Expo Go), because calls use native modules. You need Xcode for iOS, or Android Studio for Android, which is only used for development.

```bash
cd mobile
cp .env.example .env   # Firebase web config and the API URL
npm install
npm run ios            # builds and installs it (npm run android for Android)
```

Add `-- --device` to install it on a connected iPhone. After that, `npm start` is enough until a native dependency or `app.config.ts` changes. On a physical phone `localhost` is the phone itself: point `EXPO_PUBLIC_API_URL` at your computer's LAN IP. `EXPO_PUBLIC_CHAT_MOCK=true` is the app's canned demo.

## Deployment

**Backend.** Docker Compose runs the built backend behind Caddy, which serves it over HTTPS and gets its certificate from Let's Encrypt. The backend publishes no ports: only Caddy reaches it. On the server, fill in `backEnd/.env` as above, put the service account key at `backEnd/creds/service-account.json`, then:

```bash
cp .env.example .env   # the vault's path and the API's domain
docker compose up -d --build
```

The domain's DNS must point at the server, with ports 80 and 443 open. The vault is mounted into the backend, and the agent's sessions live in the `agent-sessions` volume. To update, `git pull` and run the same command again.

**Web.** Deployed on Vercel with `web` as the root directory and the `VITE_*` variables set in the Vercel project. Vite bakes them in at build time, so changing one needs a new deployment.

**Mobile.** [EAS](https://expo.dev/eas) builds the app and uploads it to TestFlight, for internal testers. It needs an Apple Developer account. Production's `EXPO_PUBLIC_*` variables live in EAS and end up inside the app, so never put secrets in them. From `mobile/`:

```bash
# Only when production's variables change
npx eas-cli env:push production --path .env.production.local

npx eas-cli build --platform ios --profile production
npx eas-cli submit --platform ios --profile production --latest
```

The build number goes up by itself. TestFlight builds expire after 90 days.

### Checks

```bash
# backEnd/
npm run lint && npm run lint:arch && npm run typecheck && npm test

# web/
npm run lint && npm run build

# mobile/
npm run lint && npm run typecheck && npm test
```

GitHub Actions runs the same checks on every pull request, plus the backend's build and the app's JavaScript bundle.
