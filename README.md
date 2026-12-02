# Reality Check — Redefining Digital Trust in the Age of AI

University final project (*AI, Robots, Virtual Humans, and People*, Sungkyunkwan University).

Reality Check is a **B2B service** that social media platforms (Instagram, TikTok, YouTube…) would integrate into their
existing apps. It is not a social network, an AI-detector website or a fact-checking site. To show how it works, this
prototype includes **Orbit**, a fictional social platform with Reality Check already built in.

Goal: make AI use more transparent, prevent harmful uses before they spread, and give people more control over what they
believe, what they consume and how their own image is used through AI — without restricting positive uses of AI.

**Live demo:** https://nanifranco.github.io/Reality-Check/

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit + component tests
npm run build      # static build in dist/
```

No API keys, accounts or paid services. All images are stored in the repository.

## The interface

Desktop: navigation on the left, the Orbit app inside a phone in the centre, and the **Reality Check panel** on the right
explaining what is happening. On tablets and phones the app fills the screen.

The three perspectives follow the app's tabs: Feed/Filters = someone **viewing** (Mina), Create = someone **publishing**
(Jun), Shield = someone **whose face is protected** (Hana Lim, fictional).

| Section | What it demonstrates |
| --- | --- |
| Social Feed | Labels on every post, *Content information* panel, **Press to Reveal** on the AI-modified crowd photo (plus *Show original* button), Share Pause for AI content |
| Create a Post | Share → “Analyzing…” → **No AI found** (publish) or **AI found**. If a real photo was edited with AI it asks for the real photo; without it, the post is published with an AI tag. Adding it shows the changes in red. Examples include the fraud ad (blocked), an ambiguous post (human review) and the satire case |
| Content Preferences | Two independent toggles that change the feed, preview, explanation and the “AI detection is not perfect” notice |
| Identity Shield | **Scan my face** (camera; if none is available it uses the demo profile photo) → requests arrive from accounts that want to publish AI posts of you → open the post → **Accept** (published with an AI tag) or **Decline** (never published) |
| Notifications | “Someone wants to post this about you” with the content (no account name), blocked posts, review status updates |
| How Reality Check Works | Pipeline, labels, false confidence, *context matters*, *consent vs. freedom of expression*, shared responsibility |

### Labels (never “authentic”)

`AI-generated content` · `AI-modified content — Original available` · `AI-modified content — Original not verified` ·
`Detection inconclusive`. Posts without AI show no label; uploads without AI are simply published.

### Presentation mode (2–3 minutes)

Press **Presentation mode** (top right). Steps appear in the right-hand panel (bottom bar on mobile) with **Previous**,
**Next** and **Restart demo**. Each step switches perspective and screen and highlights what to use:

1. Browse a normal feed
2. Discover AI-modified content (panel explains detection without a signature)
3. Press and hold to reveal the original
4. Change AI content preferences → feed updates
5. Publish the fraudulent investment ad → blocked before publication
6. Identity Shield → scan your face → decline a request to post AI content of you
7. Political satire exception → human review (and compare with the blocked “real statement”)

**Reset** (top bar) or **Restart demo** restores everything, including saved preferences.

## Functional vs. simulated

Simulated results are tagged **SIMULATED** in the interface. Nothing claims real AI detection, biometric recognition or
content verification.

| Functional | Simulated |
| --- | --- |
| Navigation, perspectives, shared state, reset, presentation mode | AI detection results and confidence (pre-written per sample; you choose the result for your own uploads) |
| Press to Reveal (mouse, touch, keyboard, accessible button) | Digital signature checks |
| Feed filtering with two independent, persisted preferences | Face matching (requests are built from your scan; the picture stays in memory and is never uploaded) |
| Image upload & preview; original comparison with a real pixel diff overlay; camera face scan | “AI found / No AI found” results (pre-set per example; a demo checkbox for your own photos) |
| Moderation policy rules (blocked / review / approved) and Identity Shield decisions that change publication status | The signals moderation rules consume; human-review progress and outcome |

## Architecture

```
src/
├── services/              ← replaceable "backend" logic (pure TypeScript, tested)
│   ├── detectionService   analysis stages, simulated results, when to ask for an original
│   ├── comparisonService  original ↔ published pixel comparison + difference overlay
│   ├── moderationService  preventive moderation policy (fraud, political impersonation, satire, ambiguity)
│   ├── feedService        preference filtering
│   ├── labels             label wording and notices
│   └── storage            localStorage for preferences
├── state/store.tsx        shared state: perspective, screen, posts, Identity Shield, attempts, reviews, notifications, presentation
├── data/                  fictional feed, upload scenarios, people, presentation steps
├── screens/               Feed, Create, Preferences, Identity Shield, Notifications, How it works
├── app/                   desktop shell with phone frame, Reality Check panel, presentation mode
└── ui/, components/       labels, content information, sheets, Press to Reveal
```

Stack: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide icons, Inter (self-hosted).

## Deployment

`.github/workflows/deploy.yml` tests, builds and deploys to GitHub Pages on every push to `main`. In the repository go to
**Settings → Pages → Build and deployment → Source** and choose **GitHub Actions** (otherwise GitHub also publishes the raw
source, which shows a blank page).

## Images

Real photos come from openly licensed sources; AI-modified versions were made with the scripts in `scripts/assets/`.
People are fictional illustrations. See [CREDITS.md](./CREDITS.md).

---

*Prototype for academic purposes. All people, accounts, companies and places are fictional.*
