# Nikolytics Radio Production Suite

Desktop production app for Nikolytics Radio — a late-night jazz radio show for founders and developers. Automates episode creation from script to final audio mixdown.

## Features

- **Stack Generator** - Generate 30-drop episode scripts using Claude API
- **Voice Generator** - Convert scripts to audio using ElevenLabs
- **Reaper Project Builder** - Arrange voice + music into .RPP files
- **Metadata Generator** - Create YouTube titles, descriptions, and tags

## Tech Stack

- **Electron** - Desktop application framework
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling
- **Webpack** - Bundling

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm start
```

This will launch the Electron app in development mode with hot reloading.

### Build

```bash
npm run make
```

This creates distributable packages for your platform.

## Project Structure

```
src/
├── components/     # React UI components
│   ├── Dashboard.tsx
│   ├── Header.tsx
│   ├── Settings.tsx
│   └── StepCard.tsx
├── services/       # API integrations
│   ├── claude.ts
│   ├── elevenlabs.ts
│   ├── gemini.ts
│   ├── reaper.ts
│   └── youtube.ts
├── utils/          # Helper functions
│   ├── audio.ts
│   ├── fileSystem.ts
│   ├── parseStack.ts
│   └── timestamp.ts
├── data/           # JSON data files
│   ├── callbacks.json
│   ├── characters.json
│   ├── dropTypes.json
│   ├── episodeStructure.json
│   └── voiceTags.json
├── App.tsx         # Main React app
├── renderer.tsx    # React entry point
├── index.ts        # Electron main process
└── preload.ts      # Electron preload script
```

## Configuration

Before using the production features, configure your API keys in Settings:

- **Anthropic API Key** - For Claude (script generation)
- **ElevenLabs API Key** - For voice synthesis
- **Google Gemini API Key** - For voice QC (optional)

## License

MIT

---

*"They're still in there. Waiting."* — Sonny Nix

