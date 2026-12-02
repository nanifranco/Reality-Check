# Reality Check

> **Not telling you what to believe. Giving you the tools to decide.**

Reality Check is a proposal for the course *AI, Robots, Virtual Humans, and People* at Sungkyunkwan University.
It is a **service that social media companies integrate into their existing platforms** to make AI-generated
and AI-modified content transparent, stop clearly harmful content before it spreads, and give people control
over what they see. It is not another social network — the social feed in this prototype ("Orbit", fictional)
only demonstrates what an integration could look like.

This repository contains a working, interactive web prototype built for a live presentation.

---

## Quick start

Requires Node.js 20+ (22 recommended).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Local development server with hot reload |
| `npm test` | Unit and component tests (Vitest + Testing Library) |
| `npm run build` | Type-check and build the static site into `dist/` |
| `npm run preview` | Serve the production build locally |

No API keys, paid services or network access are needed at runtime. All images ship in the repo.

## The site

| Page | Route | Contents |
| --- | --- | --- |
| About | `#/` | Landing page: problem, proposal, features, principles, a working Press to Reveal |
| Interactive demo | `#/demo` | Fictional platform "Orbit" with Reality Check integrated, plus the guided demo |
| How it works | `#/how-it-works` | Ecosystem (AI developers, platforms, regulators, oversight), image lifecycle, architecture, limitations |

### Presenting (≈ 2 minutes)

1. Open **Interactive demo** and press **Start guided demo** (or the floating *Guided demo* button).
2. Follow the 7 steps. Each step switches to the right section, scrolls to and highlights what to click,
   and turns green when completed:
   1. Open the feed · 2. Find the AI-modified post · 3. Press and hold to reveal ·
   4. Hide fully AI-generated content · 5. Try to publish without the original ·
   6. Submit the original and verify · 7. Block a harmful post (and appeal).
3. **Reset demo** (in the header strip or the presenter panel) clears preferences, published posts and
   all panel states so the presentation can be repeated.

Tip: the guided example in *Create* is pre-loaded while the guided demo is open, and can be reloaded at any
time with **Load guided example**.

## Features — functional vs. simulated

The prototype separates what genuinely works from what is simulated. Simulated results are marked in the UI
with an orange **SIMULATED** tag; nothing is presented as real AI analysis.

| Feature | Functional | Simulated |
| --- | --- | --- |
| **1. Digital AI signatures** (*Signature reader*, post *Details* drawer) | Classification logic that turns a manifest into one of four labels; step-by-step trace | The manifests themselves (fictional signers and tools). The prototype cannot read real signatures or detect AI. |
| **2. Original content submission** (*Create*) | Image upload & preview, category declaration, publication rules (restricted / approved / review / mandatory label), privacy-exemption request, publishing into the feed | The "signature reader result" for the uploaded file (presenter-selected). Original↔edit "verification" uses a toy 16×16 image fingerprint — not forensic matching. |
| **3. Press to Reveal** | Fully functional: pointer, mouse, touch and keyboard (hold Space/Enter), plus an accessible *Show original* toggle | — |
| **4. Labels & feed control** | Labels on every post; preferences filter the feed instantly and persist in `localStorage` | Labels derive from simulated manifests |
| **5. Harm prevention** (*Safety center*) | Policy rules, three outcomes (approved / blocked / pending review), appeal flow | Scenario signals are hand-written for fictional, text-only cases; free-text check uses keyword heuristics; appeal outcomes are scripted |
| **Guided demo & reset** | Fully functional | — |

Important design rules enforced in code:

- The absence of a signature is **never** shown as proof of authenticity ("No AI indicators detected").
- Broken or stripped signatures produce **"Unverified provenance"**, not an accusation.
- Satire, comedy, entertainment and art are **not** blocked automatically.
- No explicit or abusive imagery is generated or displayed; harmful scenarios are described in text only.

## Architecture

```
src/
├── services/                 ← replaceable "backend" modules (pure TypeScript)
│   ├── provenanceService.ts  signature → label classification, original↔edit linking (simulated)
│   ├── publicationService.ts mandatory-original publication policy
│   ├── moderationService.ts  pre-publication harm policy, scenarios, appeal data (simulated signals)
│   ├── feedService.ts        preference-based feed filtering (functional)
│   └── storage.ts            localStorage persistence for preferences
├── context/DemoContext.tsx   demo state: preferences, published posts, guided-demo progress, reset
├── data/
│   ├── posts.ts              demo feed with simulated provenance manifests
│   └── guideSteps.ts         the 7-step presentation script
├── components/               PressToReveal, PostCard, ProvenanceDrawer, FeedPreferencesPanel,
│                             PublishFlow, SignatureLab, SafetyCenter, GuidedDemo, …
├── pages/                    HomePage, DemoPage, HowItWorksPage
└── assets/demo/              local before/after images (see CREDITS.md)
```

- **Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide icons, React Router (hash routing), Inter (self-hosted via Fontsource).
- **Integration seams:** `ProvenanceProvider` in `provenanceService.ts` is the interface a real signature
  validator (e.g. a C2PA-style content-credentials verifier) and a robust perceptual-matching service would
  implement. `moderate()` takes a `ModerationSignals` object, which in production would be filled by real
  classifiers, consent registries and human reviewers. The UI only talks to these modules, so swapping them
  does not require interface changes.
- **No backend:** everything runs in the browser. Uploaded images never leave the device (object URLs only).

## Deployment (GitHub Pages)

The site is a static build with a relative base path (`base: './'`) and hash routing, so it works at
`https://<user>.github.io/<repo>/` without extra configuration.

A workflow at `.github/workflows/deploy.yml` tests, builds and deploys on every push to `main`.
One-time setup in the repository:

1. Go to **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab).

The site will then be available at `https://nanifranco.github.io/Reality-Check/`.

## Images

Before/after pairs were made from openly licensed photos with the scripts in `scripts/assets/`
(compositing, inpainting and colour blending with OpenCV). See [CREDITS.md](./CREDITS.md) for sources
and licenses.

## Ethical principles

Transparency rather than censorship · Prevention rather than relying on victims to report · Individual
freedom and informed decisions · Shared responsibility between companies and society · Privacy and consent ·
Honesty about technical limits and uncertainty · Respect for legitimate creative uses of AI.

---

*Prototype for academic purposes. All accounts, companies, people and tools in the demo are fictional.*
