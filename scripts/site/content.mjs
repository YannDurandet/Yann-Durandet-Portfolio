// All the words on the site. Edit here, then run: node scripts/site/build.mjs
export const BOOK = 'https://calendar.app.google/PmwnjAqDaKGZMb2t8';
export const EMAIL = 'yann@durandet.studio';
export const BOOKING = 'Now booking from 15 January 2027.';
export const ORIGIN = 'https://durandet.studio';
export const SOCIALS = [['Instagram', 'https://instagram.com/durandet.studio'], ['LinkedIn', 'https://www.linkedin.com/in/yann-durandet-web-designer/'], ['Contra', 'https://contra.com/y/yanndurandet'], ['Malt', 'https://www.malt.fr/profile/yanndurandet']];
export const SIDE = [['Department of Racing Drivers', 'https://dord.racing'], ['Pinpire', 'https://pinpire.com'], ['8 bits image editor', 'https://yanndurandet.me/8bitseditor/']];

// The classification. c: p = purple (the big one), g = green (delivered), y = yellow (still running). `page` = has a case study.
export const PROJECTS = [
  { code: 'SOF', name: 'Sofia by SGS', kind: 'Enterprise UX', type: 'In-house', c: 'p', img: 'sofia', page: 'sofia' },
  { code: 'VAN', name: 'Vantage Automobiles', kind: 'Brand identity', type: 'Client', c: 'g', img: 'vantage', page: 'vantage' },
  { code: 'DRD', name: 'Department of Racing Drivers', kind: 'Branding and web', type: 'Active', c: 'y', img: 'dord', page: 'dord' },
  { code: 'PIN', name: 'Pinpire', kind: 'Web game', type: 'Active', c: 'y', img: 'pinpire', page: 'pinpire' },
  { code: 'SNR', name: 'SONAR', kind: 'Brand identity', type: 'Academic', c: 'g', img: 'sonar' },
  { code: 'EVR', name: 'Everium', kind: 'App design', type: 'Academic', c: 'g', img: 'everium' },
  { code: 'GRT', name: 'Grotti', kind: 'Brand identity', type: 'Academic', c: 'g', img: 'grotti' },
  { code: 'LUN', name: 'Bijouterie Luna Leaf', kind: 'Brand identity', type: 'Academic', c: 'g', img: 'luna' },
  { code: 'SNG', name: 'Singe Racing', kind: 'Brand identity', type: 'Academic', c: 'g', img: 'singe' },
  { code: 'ZIG', name: 'Zigzaggo', kind: 'Brand identity', type: 'Academic', c: 'g', img: 'zigzaggo' },
  { code: 'PET', name: 'Association de Pétanque', kind: 'Brand identity', type: 'Academic', c: 'g', img: 'petanque' },
  { code: 'PHI', name: 'Restaurant Philippe', kind: 'Brand identity', type: 'Academic', c: 'g', img: 'philippe' },
  { code: 'AEN', name: 'Art Evasion Nature', kind: 'Brand identity', type: 'Academic', c: 'g', img: 'evasion' },
  { code: 'DRN', name: 'Drones Focus', kind: 'Brand identity', type: 'Academic', c: 'g', img: 'drones' },
  { code: 'MAX', name: 'F1 Verstappen Poster', kind: 'Illustration', type: 'Academic', c: 'g', img: 'verstappen' },
];

// Case studies. Blocks: h (heading + paragraphs), img, icons, compare, list, quote. s = which sector of the lap the block belongs to.
export const CASES = {
  sofia: {
    title: 'Sofia by SGS', size: [1920, 1080], alt: 'Sofia by SGS logo on the platform login screen',
    desc: "Enterprise UX redesign: a two-year overhaul of SGS's global oil condition monitoring platform, used by 97,000 people across 40+ countries.",
    hook: '97,000 people used this software every day. Nobody had asked them what they actually needed.',
    card: '97,000 people used this software every day. Nobody had asked them what they actually needed. Two years, every screen, one designer.',
    facts: [['Role', 'Lead Designer'], ['Scope', 'Full UX and UI'], ['Timeline', '2023 to 2025'], ['Format', 'Apprenticeship'], ['Sector', 'Enterprise software']],
    stats: [['97,000', 'Users worldwide'], ['40+', 'Countries'], ['17+', 'Languages supported'], ['2M+', 'Samples processed a year']],
    blocks: [
      { s: 0, h: 'What is SOFIA?', p: ["SOFIA, short for Solutions for Oil and Fluid Information Applications, is SGS's global enterprise platform for Oil Condition Monitoring. Maintenance engineers, fleet managers, and industrial operators use it to track the health of machinery oils, greases, and fluids across transportation, wind energy, mining, and marine industries.", 'When a sample comes back abnormal, SOFIA tells you before a turbine fails or an engine seizes. SGS processes over 2 million oil samples a year through the platform, with results available 24/7 across a web dashboard and mobile app.', "SGS is the world's leading Testing, Inspection and Certification company, one of the most trusted names in industrial quality assurance globally. Sofia is one of their central operational tools."] },
      { s: 0, h: 'A platform that had outgrown its design.', p: ['When I joined SGS as a design apprentice in 2023, Sofia worked, technically. But it had grown faster than its design had. Years of incremental development had left it with inconsistent visual patterns, fragmented navigation logic, no component system, and an interface that had never been intentionally designed for the scale it had reached.', '97,000 users. 17+ languages. Industries ranging from wind turbine maintenance to marine fleet management. And a design that had never had a dedicated designer behind it.', 'The brief wasn\'t "make it look nicer." It was: audit everything, understand what\'s broken, fix it, and ship it globally.'] },
      { s: 1, compare: ['sofia-before', 'sofia-after'], size: [848, 1120], cap: 'The same form before and after. Drag the jaw across to compare.' },
      { s: 1, h: 'Two years. Every screen. One designer.', p: ['I started with a full UX audit: mapping every screen, every user flow, every friction point. Not to catalogue problems, but to understand the system before touching it. In enterprise software at this scale, an uninformed change creates three new problems for every one it fixes.', 'From the audit came a complete rework of the information architecture: navigation restructured around actual user tasks rather than internal data models. Then a component library built from scratch, the first time Sofia had one.', 'Every screen was redesigned in high fidelity before being handed to development. No handoff gaps, because there was only one designer. I was present through implementation, QA, and the global rollout.'] },
      { s: 1, img: 'sofia-icons', single: true, size: [1620, 450], alt: 'Thirty-odd interface icons drawn for Sofia, from search and download to sample labels', cap: 'The icon set. Move the glass over it.' },
      { s: 1, h: 'What I built.', list: [['UX research and audit', 'Mapped the entire existing platform, identified structural and usability failures, and presented findings to stakeholders before a single pixel changed.'], ['Information architecture', 'Rebuilt the navigation and page hierarchy from scratch, prioritising the workflows that 97,000 users actually perform every day.'], ['Component library', "Designed and documented Sofia's first ever shared component system: a reusable set of UI elements built for consistency at scale and long-term maintainability."], ['UI design', 'Full high-fidelity redesign across the entire platform, from dashboard to report detail views, in all supported screen sizes.'], ['Design QA', 'Stayed involved through implementation to catch regressions and ensure the delivered product matched the design intent.']] },
      { s: 2, img: 'sofia-phone', size: [1920, 1080], alt: 'A phone lying on a marble step, showing the Sofia mobile app splash screen', cap: 'The mobile app.' },
      { s: 2, quote: "The redesigned Sofia shipped to a global rollout without a single major regression in user feedback. For a platform at that scale, that's not a given." },
      { s: 2, h: 'Shipped. Globally. Clean.', p: ["The redesigned platform went live across SGS's global network without a significant regression in user feedback: a meaningful benchmark for an enterprise tool at this scale, used daily by nearly 100,000 people with no tolerance for downtime or confusion.", 'The component library built during the project is now the design foundation for ongoing Sofia development. The information architecture rebuilt from scratch became the navigation structure shipped in the final product.'] },
    ],
    lap: 'Reading it took you', after: 'Making it took two years.', cta: "Have a product that's outgrown its design?",
  },
  vantage: {
    title: 'Vantage Automobiles', size: [1920, 1200], alt: 'Vantage logo in cream on dark blue',
    desc: 'Brand identity design for Vantage Automobiles. Visual identity, logo system, and brand guidelines for an independent automotive client.',
    hook: 'An automotive consultancy that came with no visual identity at all.',
    card: 'An automotive consultancy that came with no visual identity at all. Logo, palette, type and guidelines, built from scratch to feel established without being stiff.',
    facts: [['Deliverable', 'Brand identity'], ['Type', 'Client work'], ['Status', 'Delivered'], ['Sector', 'Automotive']],
    blocks: [
      { s: 0, h: 'What is Vantage Automobiles?', p: ['Vantage Automobiles is an independent automotive consultancy helping clients source, evaluate, and acquire vehicles with confidence. Operating in a market where trust is the product, they needed a brand identity that would communicate credibility and expertise from the first impression, something that felt established without being stiff.'] },
      { s: 0, h: 'The brief.', p: ['Vantage came with no visual identity at all. The brief was to build one from scratch: a logo system, a colour palette, and a set of guidelines that would give the business a professional face across every touchpoint. The design challenge was distinguishing a young consultancy in a field where competitors either lean on heritage clichés or underdifferentiated corporate aesthetics.'] },
      { s: 1, h: 'How I approached it.', p: ['I started with a positioning exercise, mapping where Vantage sat between warmth and precision, approachability and authority. From there, moodboards led to logo exploration: several directions were tested before landing on a mark that balanced confidence with restraint. Typography and colour were chosen to reinforce the same qualities: reliable, legible, credible.'] },
      { s: 1, h: 'What I built.', list: [['Logo', 'A primary logo and logomark with usage variations.'], ['System', 'A complete colour palette and typographic system.'], ['Guidelines', 'A brand guidelines document for consistent application.'], ['Mockups', 'The identity applied across real-world contexts: stationery, signage, and digital formats.']] },
      { s: 2, h: 'Result.', p: ['The brand was delivered and well received. It gave Vantage a clear, professional face to take into the market, something that could hold its own against more established players while still feeling specific to who they are.'] },
    ],
    lap: 'Your lap of this page', cta: 'Have a project in mind?',
  },
  dord: {
    title: 'Department of Racing Drivers', size: [1920, 1200], alt: 'DORD wordmark beside its race calendar',
    desc: 'Branding and web design for the Department of Racing Drivers (DORD), an active motorsport passion project covering international racing.',
    hook: 'A motorsport media platform, held to the same standard as any client brief.',
    card: 'A motorsport media platform built from scratch as a passion project, held to the same standard as any client brief.',
    facts: [['Deliverable', 'Branding and web'], ['Type', 'Active project'], ['Status', 'Live and ongoing'], ['Sector', 'Motorsport']],
    visit: ['Visit DORD', 'https://dord.racing'],
    blocks: [
      { s: 0, h: 'What is DORD?', p: ['DORD, short for Department of Racing Drivers, is a motorsport media platform I built from scratch as a personal passion project. It covers international racing series: from Formula 1 to endurance racing, rallying, and more. More than a blog, it operates like a real editorial outlet, with a defined visual identity, a structured content architecture, and a tone of voice built around the sport.'] },
      { s: 0, h: 'Building something from scratch.', p: ["The tension with a passion project is that it risks looking like one. Motorsport content exists in abundance, from official team feeds to fan wikis, but very little of it is designed with care. The challenge was holding myself to the same standard I'd apply to any client brief: a coherent brand system, a scalable design language, and copy that reads like it belongs somewhere worth reading."] },
      { s: 1, h: 'How it evolved.', p: ['DORD started as an informal project with no fixed direction. Over time, a clearer editorial identity emerged: typographic-led, restrained in colour, structured around legibility and hierarchy. The logo was refined, the type stack locked in, and the layout system built to flex across race reports, standings tables, and longer editorial pieces. Today it runs on a clean, publication-style design that prioritises content over decoration.'] },
      { s: 1, h: 'What exists today.', list: [['Logo and wordmark', 'A complete logo and wordmark system.'], ['Colour and type', 'A defined colour palette and typographic scale.'], ['Website', 'Fully designed, and live.'], ['Race calendar', 'Interactive, tracking international motorsport schedules.']], p: ['Each element was designed to work together as a system, not a collection of isolated assets.'] },
      { s: 2, h: 'See it live.', visit: true },
    ],
    lap: 'Your lap of this page', cta: 'Have a project in mind?',
  },
  pinpire: {
    title: 'Pinpire', size: [1920, 1200], alt: 'Pinpire game screen: a map of Europe in 1650 with the countries found so far coloured in',
    desc: 'A historical map quiz where the year you pick decides which empires and kingdoms exist. Designed in Figma, built with Claude Code.',
    hook: 'A map quiz where the year you choose decides which empires and kingdoms exist.',
    card: 'A map quiz where the year you choose decides which empires and kingdoms exist. Designed first, built second, playable now.',
    facts: [['Role', 'Designer and owner'], ['Scope', 'Concept and UI design'], ['Built with', 'Claude Code'], ['Status', 'Live, redesign in progress'], ['Hosted on', 'Cloudflare']],
    visit: ['Play Pinpire', 'https://pinpire.com'],
    blocks: [
      { s: 0, h: 'What is Pinpire?', p: ['Pinpire is a browser-based historical map quiz in the style of Seterra. You pick a region and a year, then click the historical polities (the empires, kingdoms and states of that era) on the map.', 'It keeps the Seterra format, find a place on a map, and adds time: the year you choose decides which polities exist on the map. I designed it, and built it with Claude Code.'] },
      { s: 0, img: 'pinpire-home', size: [1920, 1200], alt: 'Pinpire home screen with a headline, the daily challenge card and the region picker', cap: 'Home, with a new daily map.' },
      { s: 1, h: 'Pick a region. Pick a year. Start pinning.', list: [['Pick a region', 'A continent, or the states of the US.'], ['Pick a year', 'It sets which empires, kingdoms and states are on the map.'], ['Click the polities', "Find each one on the map as it's asked."]] },
      { s: 1, img: 'pinpire-regions', size: [1920, 1200], alt: 'Pinpire region picker: nine cards, from Europe to France, each with its range of years', cap: 'Nine regions, each with its own range of years.' },
      { s: 1, h: 'Designed first, built second.', p: ["I'm the sole designer and owner of Pinpire. The workflow is design first: I lay out the interface in Figma, then I handle the build.", 'The game is live and playable today, and its interface is polished.', 'The name took a few tries. The project started as Chrono Pin, then became Pin the Past, until other games turned out to use that name, or one very close to it. The new name had to start with “Pin” so my pin logo would still fit. That led to Pinpire.'] },
      { s: 2, img: 'pinpire-mobile', size: [1920, 1200], alt: 'Pinpire on phones: home screen, map view and list view', cap: 'Home, map view and list view on a phone.' },
      { s: 2, h: 'How it was made.', list: [['Figma', 'The interface is laid out there first, screen by screen.'], ['React and Vue', 'To build the app, working from my designs.'], ['Cloudflare Workers', 'The game runs on Workers, and the pinpire.com domain is registered with Cloudflare too.']] },
      { s: 2, h: 'Try it yourself.', visit: true },
    ],
    lap: 'Your lap of this page', cta: 'Have a project in mind?',
  },
};
