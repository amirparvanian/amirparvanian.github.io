# Amir Parvanian — rendered construction journey

A bilingual Italian / English renovation website built as a continuous, scroll-controlled journey through a technically ordered construction sequence.

## Construction order

The experience now follows the real dependency of building work. Finished layers never revert to unfinished states later in the journey.

1. **Structure** — reinforced concrete, masonry and roof structure
2. **Envelope** — roof membrane, insulation system, mesh/base coat and façade finish
3. **Plumbing and heating rough-in** — hot/cold water, drains, manifolds, heating and sanitary connections before wall closure
4. **Electrical rough-in** — conduits, wiring and outlet boxes before drywall and skim coat
5. **Wall closure** — framing, insulation, gypsum boards, taped joints and white skim coat; no paint is shown yet
6. **Painting** — an isolated photoreal roller follows scroll while the white wall becomes terracotta
7. **Floors and tiles** — flooring installation occurs after painting; the terracotta wall remains finished and protected
8. **Final details and delivery** — security-door adjustment, sealing, maintenance, inspection and final handover

All 14 requested service areas are included across these chapters.

## Visual continuity

- The painted wall remains terracotta in every scene after painting.
- Flooring and door-installation renders were created with the same finished wall colour.
- The flooring chapter uses a compact top panel and a lighter lower scrim so adhesive ridges, spacers, tiles, tools and timber planks remain unobstructed on desktop and mobile.
- Plumbing and electrical systems appear before drywall and surface finishes.
- Electrical rough-in, drywall/skim coat and painting all retain a continuous unfinished cement screed with no tiles, parquet, laminate, grout lines or baseboards.
- Finished flooring first appears only in the dedicated flooring chapter; its completed state is then preserved through final delivery.
- The painting chapter uses a separate terracotta-wall render with an unfinished floor, preventing the completed flooring image from appearing early.
- The final chapter includes active security-door work and project calls to action rather than an empty completed room.

## Plumbing accuracy

The bathroom rough-in shows:

- A red/blue supply pair terminating directly below the front mixer
- A separate red/blue supply pair terminating directly below the right-side mixer
- No red or blue pipe continuing above either mixer
- One neutral mixed-water riser continuing from the front mixer to the overhead shower
- Short, separate basin, toilet and radiator connections
- No shower glass, enclosure frame or protective plastic at this rough-in stage; the shower screen belongs to a later completed stage
- The radiator is fully visible without a towel or other finished-stage textile

## Brand identity

The supplied Parvanian monogram has been faithfully vectorised from the identity sheet. The gold-on-dark version is used in the fixed header and footer, the teal master is retained as `brand-logo-teal.svg`, and the browser favicon uses the approved navy/gold combination. The fixed header intentionally shows the monogram alone; the personal name remains in the footer and page metadata.

## Warm cinematic opening

The first three chapters use upgraded photorealistic renders with warm late-afternoon light, deeper material texture and a restrained architectural color grade. Their treatment is isolated in `cinematic-scenes.css`, so the remaining construction sequence and approved later scenes are unchanged. The first exterior pair preserves the same building and camera continuity; the plumbing chapter preserves the corrected red/blue pipe terminations.

## Mobile-performance strategy

- No WebGL, large video or continuous canvas rendering
- Current and nearby scenes are loaded; distant scene sources are released
- requestAnimationFrame scroll engine
- Mobile transitions use opacity and clip-path without scene or camera zoom
- All 16:9 construction renders use `object-fit: contain` on phones so the complete image remains visible instead of being cropped
- Mobile copy sits below the complete render; the flooring panel no longer covers the image
- Blur and grain effects are disabled on small screens
- `100svh`, safe-area insets and orientation-change recalculation
- Reduced-motion preference support

## Technical notes

- Static HTML, CSS and JavaScript
- No external runtime, font or animation dependency
- Italian / English switch
- Direct chapter navigation
- Dedicated `Chi siamo / About us` section with Navid’s full professional profile, qualifications, services, sustainable-architecture approach and 6+ years of field experience
- `Chi siamo / About us` links in desktop, mobile and footer navigation
- WhatsApp quote form without backend data storage
- Local Business structured data

## Run locally

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Current configuration

- Name: Amir Parvanian
- Area: Torino e provincia
- Phone / WhatsApp: +39 351 641 9842
- Experience: 6+ years
