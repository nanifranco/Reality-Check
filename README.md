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

The whole site is the interactive demo: **Orbit**, a fictional photo-sharing app (feed, stories, explore,
profile, create post) with Reality Check integrated. Orbit uses its own name and look; it does not use any
real platform's branding. The feed is set during election week in the fictional city of Daebong: an AI-inflated
rally photo, a cloned-voice "leaked audio" of a candidate (behind an election warning), a fake flood photo, an
election-commission notice and AI memes. All people, parties, outlets and places are fictional.

| Where | What to try |
| --- | --- |
| Feed | Labels under each username (tap **Why?** for provenance details), press and hold AI-modified photos, double-tap to like, comments |
| Stories | The `realitycheck` story explains each feature; other stories show labelled posts |
| Content preferences (sliders icon, right column, feed banner) | Hide AI-generated / AI-modified content with a live preview; hidden posts leave a "Show" placeholder |
| Share (paper plane) | **Share Pause**: AI-generated / AI-modified posts ask you to pause 3 s before sharing; real photos share instantly |
| Likeness Shield (face icon) | Scan your face with the camera (or use the fictional candidate's demo face). Unapproved AI content of that face is blocked automatically; real recordings are never blocked |
| Create (+) | Upload your own image or use an example (incl. an AI deepfake and a real phone video of the protected face); AI disclosure, mandatory original + verification, privacy exemption, Likeness Shield, pre-publication safety check, appeal |
| Explore / Profile | Filtered photo grid; your shared posts |

### Presenting (≈ 2 minutes)

1. Press **Guided demo** (bottom-right) or **Start guided demo** in the right column.
2. Follow the 9 steps. Each step opens the right screen, highlights what to use and turns green when done:
   1. Open the feed · 2. Find the AI-modified rally photo · 3. Press and hold to reveal ·
   4. Share Pause · 5. Hide fully AI-generated content · 6. Try to share the edited photo without its original ·
   7. Add the original, verify and share · 8. Share the "Giveaway flyer" — blocked, then appeal ·
   9. Likeness Shield — enrol a face, the AI deepfake is blocked, the real video is allowed.
3. **Reset demo** (sidebar or presenter panel) clears preferences, posts and all screens.

## Features — functional vs. simulated

The prototype separates what genuinely works from what is simulated. Simulated results are marked in the UI
with an orange **SIMULATED** tag; nothing is presented as real AI analysis.

| Feature | Functional | Simulated |
| --- | --- | --- |
| **1. Digital AI signatures** (label under each username → *Why?* sheet) | Classification logic that turns a manifest into one of four labels; step-by-step trace | The manifests themselves (fictional signers and tools). The prototype cannot read real signatures or detect AI. |
| **2. Original content submission** (*Create*) | Image upload & preview, category declaration, publication rules (restricted / approved / review / mandatory label), privacy-exemption request, publishing into the feed | The "signature reader result" for the uploaded file (presenter-selected). Original↔edit "verification" uses a toy 16×16 image fingerprint — not forensic matching. |
| **3. Press to Reveal** | Fully functional: pointer, mouse, touch and keyboard (hold Space/Enter), plus an accessible *Show original* toggle | — |
| **4. Labels & feed control** | Labels on every post; preferences filter the feed instantly and persist in `localStorage` | Labels derive from simulated manifests |
| **5. Harm prevention** (runs when you press *Share*) | Policy rules (incl. non-consensual intimate imagery, impersonation, scams, identity theft), approved / blocked / pending review, appeal flow | Signals come from keyword heuristics on the caption; appeal outcomes are scripted. No harmful imagery is shown — the scam example is a fictional text flyer |
| **Share Pause** | Fully functional (3-second pause, only for AI content) | — |
| **Likeness Shield** | Camera capture (stays in memory), enrolment, policy (block unapproved AI content, never real recordings), approvals, activity log | Face matching: test images are built from the enrolled face, so the "match" is known in advance |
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
│   ├── moderationService.ts  pre-publication harm policy + caption heuristics (simulated signals)
│   ├── likenessService.ts    Likeness Shield policy + test-image composer (matching simulated)
│   ├── feedService.ts        preference-based feed filtering (functional)
│   └── storage.ts            localStorage persistence for preferences
├── context/DemoContext.tsx   demo state: preferences, posts, screens, guided-demo progress, reset
├── data/                     demo posts (simulated manifests) and the 7-step presentation script
├── social/                   the Orbit app: SocialApp, FeedPost, Stories, CreatePostModal,
│                             ContentPreferences, ProvenanceSheet, Grid (explore/profile), Modal
├── components/               PressToReveal, labels, logo, presenter panel
└── assets/demo/              local images (see CREDITS.md)
```

- **Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide icons, Inter (self-hosted via Fontsource).
- **Integration seams:** `ProvenanceProvider` in `provenanceService.ts` is the interface a real signature
  validator (e.g. a C2PA-style content-credentials verifier) and a robust perceptual-matching service would
  implement. `moderate()` takes a `ModerationSignals` object, which in production would be filled by real
  classifiers, consent registries and human reviewers. The UI only talks to these modules, so swapping them
  does not require interface changes.
- **No backend:** everything runs in the browser. Uploaded images never leave the device (object URLs only).

## Deployment (GitHub Pages)

The site is a single static page with a relative base path (`base: './'`), so it works at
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
