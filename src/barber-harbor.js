const archive = `${import.meta.env.BASE_URL}assets/archive/`;
const birds = [
  { x: 1712, y: 677, width: 66, height: 36 },
  { x: 1846, y: 804, width: 90, height: 63 },
  { x: 2006, y: 867, width: 55, height: 31 },
];

function detail(kind, bird, index) {
  return `<image href="${archive}barber-gulls/${kind}-${index + 1}.png" x="${bird.x}" y="${bird.y}" width="${bird.width}" height="${bird.height}"/>`;
}

// Local paper repairs remain fixed. Each moving sprite contains only the
// bird's ink. Reduced motion leaves the printed birds in place.
export const barberHarbor = `<svg class="harbor-art barber-harbor" viewBox="377 397 2640 1120"
  aria-hidden="true">
  <defs>
    <!-- Match the grayscale sky repairs to the paper and ink of the proof. -->
    <filter id="engraved-ink" color-interpolation-filters="sRGB">
      <feComponentTransfer>
        <feFuncR type="linear" slope=".906" intercept=".096"/>
        <feFuncG type="linear" slope=".885" intercept=".081"/>
        <feFuncB type="linear" slope=".818" intercept=".064"/>
      </feComponentTransfer>
    </filter>
    <image id="barber-sheet" style="filter:grayscale(1)" href="${archive}barber-1839-source.jpg" width="2302" height="4031" transform="matrix(0 -1 1 0 0 2302)"/>
  </defs>
  <g class="barber-adaptation" filter="url(#engraved-ink)">
    ${birds.map((bird, index) => detail('sky', bird, index)).join('')}
    ${birds.map((bird, index) => `<g class="engraved-gull" data-bird="${index}"
      style="transform-origin:${bird.x + bird.width / 2 - 377}px ${bird.y + bird.height / 2 - 397}px">
      ${detail('gull', bird, index)}
    </g>`).join('')}
  </g>
</svg>`;
