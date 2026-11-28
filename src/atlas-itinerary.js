// Ordered editorial itinerary from docs/pequod-itinerary-17-stages.md.
export const oceans = [
  'Atlantic Ocean',
  'Indian Ocean and Sunda',
  'Western and equatorial Pacific',
];

export const stages = [
  [0, 'Nantucket', [22], 'Named departure', 'The Pequod leaves Nantucket on Christmas Day.'],
  [0, 'Southward in the North Atlantic', [28, 29], 'Narrated direction', 'The ship sails south out of the northern winter.'],
  [0, 'Azores cruising ground', [51], 'Named offshore ground', 'The first of the four Atlantic cruising grounds Ishmael names.'],
  [0, 'Cape Verde cruising ground', [51], 'Named offshore ground', 'From these waters the next named ground lies across the Atlantic to the southwest.'],
  [0, 'Plate Ground', [51], 'Named offshore ground', 'The Pequod passes off the mouth of the Río de la Plata, across the South Atlantic from Cape Verde.'],
  [0, 'Carrol Ground', [51], 'Named offshore region', 'The voyage turns back east to an “unstaked, watery locality” south of St. Helena.'],
  [0, 'Cape of Good Hope', [51], 'Narrated passage', 'The Pequod rounds the Cape and turns east into the Indian Ocean.'],
  [1, 'Off the Crozetts', [52], 'Named offshore region', 'Southeast of the Cape, the ship passes off the Crozets, a ground Ishmael associates with right whaling.'],
  [1, 'Northeast toward Java', [58, 59, 60, 61], 'Narrated direction', 'From the Crozets the Pequod steers northeast through the Indian Ocean.'],
  [1, 'Java Head and Sunda Strait', [87], 'Named approach', 'The Pequod draws near Sunda Strait, between Sumatra and Java.'],
  [1, 'Java Sea and northbound waters', [87, 109], 'Planned passage', 'Ahab is “purposing to pass” through the Javan Sea. The intervening route remains uncertain.'],
  [1, 'Waters near the Philippines', [87, 109], 'Inferred passage', 'Ahab projects an inshore sweep. The later narration places the ship near Formosa and Bashee.'],
  [2, 'Bashee Isles', [109, 110, 111], 'Narrated passage', 'Between Luzon and Formosa, the Pequod passes the Bashee Isles and enters the Pacific.'],
  [2, 'Japanese sperm-whaling grounds', [111, 112, 113, 114, 115, 116, 117, 118], 'Named offshore region', 'The novel places the ship in the Japanese cruising grounds of the western North Pacific.'],
  [2, 'Southeast toward the equator', [118, 119, 120, 121, 122, 123, 124, 125, 126], 'Narrated direction', 'The ship leaves the Japanese grounds and moves southeast toward the equatorial fishing grounds.'],
  [2, 'Outskirts of the equatorial grounds', [126], 'Narrated offshore region', 'At the edge of the fishing grounds, the Pequod passes unnamed rocky islets.'],
  [2, 'Season-on-the-Line', [128, 129, 130, 131, 132, 133, 134, 135], 'Narrated region · longitude unknown', 'The final chase and loss of the Pequod take place in the equatorial Pacific. The wreck’s longitude is unknown.'],
].map(([ocean, title, chapters, evidence, note], index) => ({
  ocean, title, chapters, evidence, note, number: index + 1,
}));

const chapterURL = (number) =>
  `https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH${String(number).padStart(4, '0')}`;

export function chapterLinks(stage) {
  const { number, chapters } = stage;
  const first = chapters[0];
  const last = chapters.at(-1);
  const range = number === 11 || chapters.length > 2 || (chapters.length === 2 && last === first + 1);
  const separator = range ? '–' : ', ';
  const endpoints = first === last ? [first] : [first, last];
  return `<span aria-label="Chapters for stage ${number}">Ch${first === last ? '.' : 's.'} ${endpoints.map(chapter =>
    `<a href="${chapterURL(chapter)}" target="_blank" rel="noopener" aria-label="Read chapter ${chapter}">${chapter}</a>`
  ).join(separator)}</span>`;
}

const itineraryList = oceans.map((ocean, index) => {
  const stops = stages.filter(stage => stage.ocean === index);
  return `<section><h3>${ocean}</h3><ol start="${stops[0].number}">
    ${stops.map(stage => `<li>
      <a href="#atlas-${stage.number}" data-atlas-jump="${stage.number}">${stage.title}</a>
      <small>${stage.evidence} · ${chapterLinks(stage)}</small>
      <p class="itinerary-note">${stage.note}</p>
    </li>`).join('')}
  </ol></section>`;
}).join('');

export const itineraryDialog = `<dialog id="atlas-itinerary" aria-labelledby="itinerary-title">
  <div class="itinerary-header">
    <h2 id="itinerary-title">The Pequod’s itinerary</h2>
    <button type="button" class="atlas-close" aria-label="Close itinerary" autofocus>×</button>
  </div>
  ${itineraryList}
</dialog>`;

export const itineraryTranscript = `<details class="route-transcript">
  <summary>Where does the Pequod actually sail?</summary>
  ${itineraryList}
</details>`;
