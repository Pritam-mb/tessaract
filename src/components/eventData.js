// Official Tesseract 2.0 event lineup grouped by Event Division.
// Note: Browse cards omit entry fees; fees are loaded inside the Registration modal.
export const realms = [
 {
  id: 'tech',
  name: 'Tech',
  color: '#52bdff',
  era: 'TECH DIVISION',
  domain: 'CODE, AI & CYBERSECURITY',
  quote: 'Write cleaner logic, crack deeper trails, and outcode every branch.',
  events: [
   ['Super Coder', 'Solve algorithmic challenges under pressure in Solo and Team rounds.', 'Competitive coding'],
   ['CTF', 'Follow encrypted trails, uncover vulnerabilities, and capture the flag.', 'Cybersecurity'],
   ['Promptwar', 'Outthink rivals in a high-speed AI prompting showdown.', 'Prompt engineering'],
   ['Tech Quiz', 'Put your computing and technology knowledge to the test in Solo and Team formats.', 'Tech quiz'],
   ['Memocodic', 'Blend coding culture, wit, and technical creativity in Memocodic.', 'Tech creativity']
  ]
 },
 {
  id: 'art',
  name: 'Art',
  color: '#ff6b78',
  era: 'ART & DESIGN DIVISION',
  domain: 'DESIGN, MEDIA & PROTOTYPES',
  quote: 'Shape how every world looks, feels, and comes alive on screen or paper.',
  events: [
   ['UI/UX Design', 'Craft intuitive digital interfaces and seamless user journeys.', 'Product design'],
   ['Model Display', 'Showcase physical prototypes, engineering builds, and working models.', 'Prototype showcase'],
   ['Photography', 'Capture light, perspective, and untold stories through your lens.', 'Visual arts'],
   ['Drawing', 'Sketch and illustrate alternate realities straight onto paper.', 'Fine arts'],
   ['OnSpot Reel', 'Shoot, edit, and deliver a captivating short reel right on the spot.', 'Filmmaking']
  ]
 },
 {
  id: 'robotics',
  name: 'Robotics',
  color: '#bc8aff',
  era: 'ROBOTICS DIVISION',
  domain: 'COMBAT, AUTONOMOUS & SPEED BOTS',
  quote: 'Whatever it takes. Prove your hardware engineering in the arena.',
  events: [
   ['Robo War (8Kg / 15Kg)', 'Heavy-duty 8Kg and 15Kg combat robots clash in the battle arena.', 'Combat robotics'],
   ['Terranova', 'Conquer steep ramps, rough obstacles, and harsh tracks with all-terrain bots.', 'Terrain robotics'],
   ['Line Follower', 'Precision sensors and autonomous control built to stay locked on course.', 'Autonomous robotics'],
   ['Robo Soccer', 'Fast, agile robots engineered to pass, defend, and score in the arena.', 'Bot soccer'],
   ['Lap Race', 'Push speed, traction, and handling to clock the fastest track laps.', 'Speed robotics']
  ]
 },
 {
  id: 'gaming',
  name: 'Gaming',
  color: '#65db9e',
  era: 'GAMING & ESPORTS DIVISION',
  domain: 'ESPORTS & STRATEGY',
  quote: 'Sharp aim, cold nerves, and decisive tactics win every match.',
  events: [
   ['BGMI', 'Drop in with your squad, survive every zone, and claim the chicken dinner.', 'Mobile esports'],
   ['Valorant', 'Coordinate abilities, sharp aim, and tactical plays in 5v5 matches.', 'PC esports'],
   ['E-Football', 'Outplay rivals on the virtual pitch with precision tactics and skill.', 'Sports gaming'],
   ['Free Fire', 'Fast-paced survival clashes where every drop and clutch decides the match.', 'Mobile esports'],
   ['Chess', 'Control the board and outmaneuver opponents across tactical rounds.', 'Strategy']
  ]
 },
 {
  id: 'arena',
  name: 'Arena',
  color: '#f4cd71',
  era: 'CAMPUS & STAGE DIVISION',
  domain: 'QUESTS, INDOOR SPORTS & TALENT',
  quote: 'Step onto the stage, follow the clues, and make your mark across campus.',
  events: [
   ['Navin Vidyarthi', 'Spotlight rising student innovators and fresh talent across the festival.', 'Student showcase'],
   ['Treasure Hunt', 'Decode trails of cryptic clues across campus before time runs out.', 'Campus quest'],
   ['Debate', 'Defend your stance, counter opposing arguments, and command the stage.', 'Oratory & logic'],
   ['Carrom', 'Precision strikes, rebounds, and tactical board control.', 'Indoor sport'],
   ['Table Tennis', 'Lightning-fast rallies demanding sharp reflexes and timing.', 'Reflex sport']
  ]
 }
];

// Entry fee tiers shown inside the "Register in this event" flow
export const EVENT_PRICING = {
  'Model Display': { tiers: [{ label: 'Standard Entry', fee: 150 }], needsTeam: true },
  'Navin Vidyarthi': { tiers: [{ label: 'Standard Entry', fee: 0 }], needsTeam: false },
  'Super Coder': { tiers: [{ label: 'Solo', fee: 100 }, { label: 'Team', fee: 150 }], needsTeam: true },
  'UI/UX Design': { tiers: [{ label: 'Standard Entry', fee: 100 }], needsTeam: false },
  'Robo War (8Kg / 15Kg)': {
    tiers: [
      { label: '8Kg Category', fee: 800 },
      { label: '15Kg Category', fee: 1000 },
      { label: 'Combo (8Kg + 15Kg)', fee: 1500 },
    ],
    needsTeam: true,
  },
  'Terranova': { tiers: [{ label: 'Team Entry', fee: 300 }], needsTeam: true },
  'Line Follower': { tiers: [{ label: 'Team Entry', fee: 200 }], needsTeam: true },
  'Robo Soccer': { tiers: [{ label: 'Team Entry', fee: 300 }], needsTeam: true },
  'Lap Race': { tiers: [{ label: 'Team Entry', fee: 300 }], needsTeam: true },
  'BGMI': { tiers: [{ label: 'Squad Entry', fee: 300 }], needsTeam: true },
  'E-Football': { tiers: [{ label: 'Solo Entry', fee: 300 }], needsTeam: false },
  'Free Fire': { tiers: [{ label: 'Squad Entry', fee: 300 }], needsTeam: true },
  'Valorant': { tiers: [{ label: '5v5 Team Entry', fee: 400 }], needsTeam: true },
  'Chess': { tiers: [{ label: 'Solo Entry', fee: 100 }], needsTeam: false },
  'Photography': { tiers: [{ label: 'Solo Entry', fee: 100 }], needsTeam: false },
  'Table Tennis': { tiers: [{ label: 'Solo Entry', fee: 100 }], needsTeam: false },
  'Carrom': { tiers: [{ label: 'Standard Entry', fee: 100 }], needsTeam: false },
  'Tech Quiz': { tiers: [{ label: 'Solo', fee: 100 }, { label: 'Team', fee: 150 }], needsTeam: true },
  'CTF': { tiers: [{ label: 'Team Entry', fee: 200 }], needsTeam: true },
  'Treasure Hunt': { tiers: [{ label: 'Team Entry', fee: 200 }], needsTeam: true },
  'Drawing': { tiers: [{ label: 'Solo Entry', fee: 100 }], needsTeam: false },
  'OnSpot Reel': { tiers: [{ label: 'Standard Entry', fee: 100 }], needsTeam: false },
  'Debate': { tiers: [{ label: 'Solo Entry', fee: 100 }], needsTeam: false },
  'Memocodic': { tiers: [{ label: 'Standard Entry', fee: 100 }], needsTeam: false },
  'Promptwar': { tiers: [{ label: 'Solo Entry', fee: 100 }], needsTeam: false },
};

export function getEventPricing(eventName) {
  return EVENT_PRICING[eventName] || { tiers: [{ label: 'Standard Entry', fee: 100 }], needsTeam: false };
}
