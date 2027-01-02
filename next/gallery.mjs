// Project gallery data. Add a project by appending an object here, dropping images in next/work/gallery/, then node next/build.mjs
// Image files: {id}.jpg, {id}-800.webp, {id}-1600.webp. Extra lightbox shots use the same pattern with their own ids.
export const GALLERY = {
  path: '/projects',
  title: 'Project gallery | Yann Durandet',
  desc: 'College and earlier studio projects by Yann Durandet: brand identity, app design, illustration, UX and front-end work recovered from the previous portfolio.',
  h1: 'Projects',
  lead: 'Earlier work from the previous portfolio, shown here with the pictures that were saved with it.',
  note: 'Every project on this page is labelled as a college project.',
  badge: 'College project',
};

// Never publish these Figma exports, even if the files turn up later.
export const EXCLUDE = ['l-agence', 'infographie-nws'];

export const PROJECTS = [
  {
    id: 'f1-posters', title: 'Formula One Grand Prix Posters', year: null, featured: true, portrait: true,
    desc: 'Three Grand Prix posters for Australia, China and Miami, combining bold typography with photography, circuit outlines or graphic patterns.',
    tags: ['Graphic design', 'Posters', 'Branding'],
    image: 'f1-australia', alt: 'Australian Grand Prix poster with a Formula One car on the Melbourne circuit and Race Week in neon type',
    size: [1190, 1684],
    more: [
      { id: 'f1-china', alt: 'Chinese Grand Prix poster in red and gold, with a circuit outline and Shanghai race details', size: [1400, 1981] },
      { id: 'f1-miami', alt: 'Miami Race Week poster with coloured vinyl records linked by a circuit line', size: [1400, 1981] },
    ],
    source: 'Figma export, Formula One file',
  },
  {
    id: 'f1-driver-posters', title: 'Formula One Driver Posters', year: null, featured: true, portrait: true,
    desc: 'Two Formula One driver posters featuring Charles Leclerc in red and green and Max Verstappen in a black, white and orange typographic composition.',
    tags: ['Graphic design', 'Posters', 'Typography'],
    image: 'f1-leclerc', alt: 'Charles Leclerc poster with Il Predestinato and Vince in large type',
    size: [1400, 1981],
    more: [
      { id: 'f1-verstappen', alt: 'Max Verstappen poster repeating his name under M4X and four championship years', size: [1400, 1981] },
    ],
    source: 'Figma export, Formula One file',
  },
  {
    id: 'sofia', title: 'Sofia by SGS', year: '2023 to 2025',
    desc: 'UX and UI redesign of the SGS oil condition monitoring platform. The picture is the login screen from the old case study.',
    tags: ['UX/UI', 'Product design'], href: '/sofia',
    image: 'sofia', alt: 'Sofia by SGS login screen with the gear logo',
    more: [
      { id: 'sofia-before', alt: 'A Sofia sample form before the redesign' },
      { id: 'sofia-after', alt: 'The same Sofia form after the redesign' },
      { id: 'sofia-icons', alt: 'Interface icons drawn for Sofia' },
      { id: 'sofia-phone', alt: 'Phone mockup of the Sofia mobile app' },
    ],
    source: 'archive/portfolio assets/work/sofia-sgs-1920px.webp and sofia-page/; also on the live /sofia page',
  },
  {
    id: 'vantage', title: 'Vantage Automobiles', year: null,
    desc: 'Brand identity for an independent automotive consultancy: logo, colour and type, shown here on a dark mockup.',
    tags: ['Branding'], href: '/vantage',
    image: 'vantage', alt: 'Vantage Consulting Automobile wordmark in cream on a dark blue mockup',
    source: 'archive/portfolio assets/work/vantage-1920px.webp',
  },
  {
    id: 'dord', title: 'Department of Racing Drivers', year: null,
    desc: 'Brand and race-calendar screens for a motorsport publication. The picture shows the wordmark beside a week of races.',
    tags: ['Branding', 'Web', 'Front-end'], href: '/dord',
    image: 'dord', alt: 'DORD wordmark beside a dark race calendar listing Formula 1, BTCC, IMSA and other series',
    source: 'archive/portfolio assets/work/dord-branding-1920px.webp',
  },
  {
    id: 'pinpire', title: 'Pinpire', year: null,
    desc: 'A historical map quiz: pick a region and a year, then find the kingdoms on the map. Designed in Figma, built with Claude Code.',
    tags: ['UX/UI', 'Web', 'Front-end'], href: 'https://pinpire.com',
    image: 'pinpire', alt: 'Pinpire home screen with a daily challenge for Europe in 1650 and a region picker',
    more: [
      { id: 'pinpire-regions', alt: 'Pinpire region picker' },
      { id: 'pinpire-game', alt: 'Pinpire map quiz in play' },
      { id: 'pinpire-mobile', alt: 'Pinpire on a phone' },
    ],
    source: 'archive/portfolio assets/work/pinpire-page/; case study copy in next/content.mjs',
  },
  {
    id: 'sonar', title: 'SONAR', year: '2025',
    desc: 'Brand identity. A custom wordmark on a copper, folded background. The old portfolio listed it as academic brand work.',
    tags: ['Branding'],
    image: 'sonar', alt: 'SONAR wordmark in white on a copper abstract background',
    more: [{ id: 'sonar-full', alt: 'Wider SONAR brand frame with the same wordmark' }],
    source: 'archive/portfolio assets/work/sonar-branding-logo-1920px.webp; older commit assets/main-work/sonar/sonar_full.jpg',
  },
  {
    id: 'everium', title: 'Everium', year: null,
    desc: 'Sport app design. The picture is a phone mockup of a log-in screen with email, password and social sign-in.',
    tags: ['UX/UI', 'App design'],
    image: 'everium', alt: 'Phone on a concrete ledge showing the Everium log-in screen',
    source: 'archive/portfolio assets/work/everium-1920px.webp',
  },
  {
    id: 'grotti', title: 'Grotti', year: null,
    desc: 'Motorsport brand identity. White wordmark with a star in the o, and Motor Sports underneath, on a red ridged ground.',
    tags: ['Branding'],
    image: 'grotti', alt: 'Grotti Motor Sports wordmark in white on a red ridged background',
    source: 'archive/portfolio assets/work/grotti-1920px.webp',
  },
  {
    id: 'luna-leaf', title: 'Bijouterie Luna Leaf', year: null,
    desc: 'Jewellery brand identity. Geometric leaves on a dark green shopping bag.',
    tags: ['Branding'],
    image: 'luna-leaf', alt: 'Hand holding a dark green Bijouterie Luna Leaf shopping bag',
    source: 'archive/portfolio assets/work/bijouterie-luna-leaf-1920px.webp; older work-grid/jewelry.webp is the same mockup',
  },
  {
    id: 'singe', title: 'Singe Racing', year: null,
    desc: 'Merch and brand identity for Singe Racing Team: a monkey-head mark on navy and cream shirts.',
    tags: ['Branding'],
    image: 'singe', alt: 'Navy and cream Singe Racing Team shirts with a monkey-head logo',
    source: 'archive/portfolio assets/work/singe-racing-1920px.webp',
  },
  {
    id: 'zigzaggo', title: 'ZigZagGO', year: '2025', wide: true,
    desc: 'Black-and-white promotional banner for ZigZagGO, an architecture app, with a geometric pattern and festival details.',
    tags: ['Branding', 'Graphic design'],
    image: 'zigzaggo-banner', alt: 'ZigZagGO banner with a black diagonal stripe pattern and festival dates 28 September to 13 October',
    size: [1400, 632],
    more: [{ id: 'zigzaggo', alt: 'ZigZagGo billboard on a glass building, with festival dates 28 September to 13 October', size: [1600, 1000] }],
    source: 'Figma export, 2025 Archive; billboard mockup from archive/portfolio assets/work/zigzaggo-1920px.webp',
  },
  {
    id: 'petanque', title: 'Boule Pétanque Saint-Pierraise', year: null,
    desc: 'Brand identity for a pétanque association. The mark is a stylised boule; the old portfolio listed it as Association de Pétanque.',
    tags: ['Branding'],
    image: 'petanque', alt: 'Boule Pétanque Saint-Pierraise logo on a dark gradient',
    source: 'archive/portfolio assets/work/petanque-1920px.webp',
  },
  {
    id: 'philippe', title: 'Restaurant Philippe', year: null,
    desc: 'Restaurant brand identity. A teal wall sign with an rP monogram and a Rouen address printed on the mockup.',
    tags: ['Branding'],
    image: 'philippe', alt: 'Teal Restaurant Philippe wall sign with an rP monogram',
    source: 'archive/portfolio assets/work/restaurant-philippe-1920px.webp',
  },
  {
    id: 'evasion', title: 'Art Evasion Nature', year: null,
    desc: 'Logo design. An abstract dark mark on a pale green ground. The old portfolio listed it as academic brand work.',
    tags: ['Branding'],
    image: 'evasion', alt: 'Abstract dark logo for Art Evasion Nature on a pale green background',
    source: 'archive/portfolio assets/work/art-evasion-nature-1920px.webp',
  },
  {
    id: 'drones', title: 'Drones Focus', year: null,
    desc: 'Logo and brand mockup. Yellow type crossing a drone photograph, with the O drawn as a lens.',
    tags: ['Branding'],
    image: 'drones', alt: 'Yellow DRONES FOCUS wordmark over a drone against a teal sky',
    source: 'archive/portfolio assets/work/drones-focus-1920px.webp',
  },
  {
    id: 'verstappen', title: 'F1 Verstappen Poster', year: null,
    desc: 'Poster illustration. A framed M4X print listing four championship years, shown on a wall.',
    tags: ['Illustration'],
    image: 'verstappen', alt: 'Framed Max Verstappen poster on a white wall beside a staircase and a window',
    source: 'archive/portfolio assets/work/poster-f1-1920px.webp',
  },
];

export const MISSING = [
  { name: '8 bits image editor', note: 'Named in the old portfolio footer as https://yanndurandet.me/8bitseditor/. That address now returns 404, and no screenshot is in this repo or the other GitHub repos.' },
  { name: '24-hour solar clock', note: 'GitHub repo 24-hours-of-gradients. The only image there is a night-sky background, not a picture of the clock itself.' },
  { name: 'Blason Bosc', note: 'demo/blason-bosc.webp in an old commit. It is a municipal coat of arms; nothing in the files shows it as original project work, so it is left out of the gallery.' },
  { name: "L'Agence mobile mockup", note: 'Left out on request. Not shown anywhere on the site.' },
  { name: 'Normandie Web School infographic', note: 'Left out on request. Not shown anywhere on the site.' },
];
