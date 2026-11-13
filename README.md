# NOESIS — Visual Consciousness Exploration Engine

An immersive visual environment exploring human perception, visual attention, relaxation, and subjective states of consciousness through generative mathematics and procedural shaders. React + Vite + Three.js + WebAudio. Sessions are gated behind a safety modal; strobe visuals are optional and off by default.

Origin: exported from Google AI Studio (https://ai.studio/apps/d7b7238a-af77-4f22-8722-7e7f0e6a073e).

## Run locally

Node.js + bun. `npm install` fails for this project (vite 8.3 requires esbuild ^0.27/0.28; the project pins ^0.25) — use bun:

```bash
bun install
bun run dev        # http://localhost:3000
bun run build      # production build in dist/
```

No backend and no API key are needed at runtime: the app is a self-contained static site.

## Google Play

Being published on Google Play as a Trusted Web Activity (TWA) wrapping the hosted app, $15.99/month subscription. See NOESIS-PLAY-PREP.md for the publish checklist. Provisional package: com.axiomzetainnovations.noesis.

## License

GNU AGPL-3.0. See LICENSE.
