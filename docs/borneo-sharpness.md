# Sharper coastlines from Java to the Philippines

Start with a native-resolution detail from Maury’s 1851 chart and ease back the camera through the tightest turns. Review the right-hand framing first. It gives the coast room to resolve while keeping the name Borneo readable.

![Three views of Borneo comparing the web sheet, original scan and original scan at a wider angle](reviews/borneo/comparison.png)

These are controlled Chromium renderings at 1× device scale, centered at chart (362, 405). Each 360 × 320 window uses the chart transform and a three-pixel segment of the existing route from [atlas-charts.js](../src/atlas-charts.js). The first two show the same area at 14 CSS pixels per chart unit. The last shows more water at 9. These are illustrative crops, independent of the page camera and scroll timing. Look at the thin coastline above the B and the grid crossing the lettering. The red route also appears to touch land here. Check its placement separately against the engraving before changing any inferred course.

## Why the labels soften

The base WebP provides 4.6 pixels per chart unit. The library scan provides 10.536. Only New England currently receives native detail. The vector line stays crisp at any zoom. The current Java Head frame spans at least 34 × 34 units, so a 1440 × 900 viewport scales each base pixel to 5.75 CSS pixels (900 ÷ 34 ÷ 4.6). Even the original would stretch 2.51 times there. A 390 × 844 phone at 3× needs about 34 physical pixels per unit at this stop. Screen density matters even when the phone looks less zoomed in.

## First implementation pass

1. Register the [verified 1750 × 1900 source crop](https://iiif.digitalcommonwealth.org/iiif/2/commonwealth:x633f9536/3350,3100,1750,1900/full/0/default.jpg) at (3350, 3100) on the 10536 × 7472 sheet. Follow the New England treatment with a locally encoded WebP, feathered perimeter and the same inner sheet transform. Check coast and grid alignment at multiple points. Expand the crop where its edge enters a close view. Record provenance, dimensions, processing, hash and bytes in the [manifest](../public/assets/archive/manifest.json). The [library record](https://collections.leventhalmap.org/search/commonwealth:x633f952x) lists no known restrictions on use.
2. Prototype stages 9–14 using the existing scroll positions. Compare the crop at current scale with a smoothly interpolated upper zoom limit near 9–10 CSS pixels per unit on desktop. Apply the limit before calculating the viewBox. Keep the route tip, turn through Sunda Strait and trailing line legible. Try a closer phone frame if the lettering gets too small. Maintain continuous travel in both directions and the existing red stroke width.
3. Measure all 17 stops and intermediate frames for magnification, including Boston and the 30° west join. Add detail elsewhere only where a visible improvement justifies the cost. Keep the base sheet available during decode. Verify cold direct links and reverse entry. Include the crop in the offline preview and asset tests. Report added bytes, decode cost and any scroll stalls. The test crop alone needs roughly 13 MB decoded as RGBA.

## Acceptance

Compare identical scroll positions before and after at 1440 × 900, 1317 × 780 and 390 × 844 at 3×. Include full frames and actual-size crops at Java Head, the Borneo crossing between stages 11 and 12, and the Bashee Isles. Choose the closest view that keeps the engraved letters distinct and coastlines continuous. Reject any visible patch edge, doubled grid, focus jump or camera stall. If the source remains soft, show the tradeoff before extending the treatment.

Watch forward and reverse travel, including wheel, keyboard, touch and reduced motion. Check all 17 deep links and the surrounding transitions. Run Playwright, the production build, public-build inspection and standalone preview checks. Bring the motion and matched frames back for review.
