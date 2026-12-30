# Heart to Flower

A small, interactive experience: tap a softly beating heart and watch its silhouette morph into a blooming flower.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## How the animation works

- The heart and flower outlines are generated from matching sets of 120 points.
- On interaction, the heart beats, then a small request-animation-frame loop interpolates those points into the five-lobed flower silhouette. The path stays continuous throughout the morph, so the heart does not disappear and get swapped for a separate image.
- The stem, leaves, petal details, and a restrained particle burst reveal in sequence around the morph.
- The experience supports pointer, touch, and keyboard interaction. Visitors can tap the flower to replay the transformation.
- `prefers-reduced-motion` skips the animated sequence and moves directly to the finished flower.

The animation uses native SVG, CSS, and React. No animation library is required.
