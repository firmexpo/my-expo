# FirmExpo — Next.js (from fmxlive.figcraft)

Next.js 15 · App Router · TypeScript · Tailwind v4 · Motion

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## How it matches the design
- Every section is generated from the design file at its **exact coordinates, fonts, letter-spacing (8%), line breaks, colors, shadows and masks** (`components/generated/*`). The page renders on the 1520px design artboard and scales down on narrower screens (`components/Stage.tsx`).
- `components/Hero.tsx` reproduces the **prototype** from the design file:
  1. logo pieces fly in and assemble (500ms ease-in), shrink to centre (500ms), move into the navbar
  2. watermark "Firm / Expo" slides in (800ms linear), glow settles (1022ms)
  3. "Demo" side-nav dissolves in (383ms), headline slides in, booth illustration pieces fly together (800ms ease-out)
  4. after 800ms, slide loop: 2000ms first dissolve, then 2800ms hold / 1000ms ease-in-out between the 6 slides
- `lib/heroData.ts` holds the animation keyframes extracted from the prototype.
- Debug a state: `/?freeze=9&slide=2`.
- Respects `prefers-reduced-motion`.

## Responsive behaviour
- **≥ 1024px (desktop)** — the exact design artboard (1520px), scaled to fit.
- **< 1024px (tablet / phone)** — a fluid layout (`components/responsive/`) that reuses the design's copy, fonts, colours, illustrations and image collages:
  - hero: logo, headline, tagline, "Explore Demo" and the 6-slide loop (stacked on phone, two columns from 768px)
  - sections stack on phone and go two-column from 768px; collages scale to their column
  - scroll-reveal fade-ups; `prefers-reduced-motion` is respected
