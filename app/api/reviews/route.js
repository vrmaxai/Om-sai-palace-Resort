import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Om Sai Palace & Resort, Korji / Khagaul, Patna)
   Verified Address: Mohammadpur Korji Rd, near Ram Janki Chowk,
                     Patna, Bihar 801105
   Verified Phone: +91 77599 33686 | Rating: 4.9★ | Open 24 Hours
   Established: ~2019 | Category: Banquet Hall, Resort & Wedding Venue
   Complete Venue Highlights & Offerings Analyzed from Profile & Photos:
   1. Grand Palace Facade & Royal Wedding Venue:
      - Illuminated white palace-style entrance gate, red carpet walkway,
        dome chandelier banquet hall & grand floral stage decor
   2. Weddings & Receptions:
      - Resort wedding venue hosting grand marriages, baraat welcomes,
        mandap setups & wedding receptions in Korji / Khagaul, Patna
   3. Engagements, Ring Ceremonies & Pre-Wedding Functions:
      - Engagement, Ring, Tilak, Haldi, Mehndi & Sangeet celebrations
   4. Birthdays, Anniversaries & Family Gatherings:
      - Private banquet & resort lawn bookings for milestone birthdays,
        wedding anniversaries and family get-togethers
   5. Resort Stay, 24-Hour Support & Catering Coordination:
      - Comfortable resort ambiance & guest rooms, round-the-clock 24-hour
        availability near Ram Janki Chowk, cooperative staff & smooth event planning
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Om Sai Palace & Resort team';
const SHOP_WORD = 'banquet hall, resort and royal wedding venue';
const PRODUCT_WORD = 'a wedding, reception, engagement, birthday party, anniversary celebration or resort stay';

// Event & Venue Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'wedding|marriage|shaadi|reception|baraat|mandap',                       w: 10, variants: [['Grand Wedding & Reception Venue', 5], ['Royal Palace Wedding Celebration', 4]] },
  { n: 'banquet|chandelier|palace facade|grand hall|decor|stage',               w: 10, variants: [['Chandelier Banquet Hall', 5], ['Grand Palace Entrance & Stage Decor', 4]] },
  { n: 'engagement|ring ceremony|tilak|haldi|mehndi|sangeet',                   w: 9,  variants: [['Engagement & Ring Ceremony', 5], ['Haldi, Mehndi & Sangeet Function', 4]] },
  { n: 'birthday|anniversary|family function|party|celebration|gathering',      w: 8,  variants: [['Birthday & Anniversary Celebration', 5], ['Family Party Booking', 3]] },
  { n: 'resort|stay|guest rooms|24 hours|parking|catering',                     w: 8,  variants: [['Resort Stay & Guest Comfort', 4], ['24-Hour Event & Catering Support', 4]] },
];

// Dedicated Local SEO Keywords covering Korji, Khagaul, Mohammadpur Korji Rd, Ram Janki Chowk & Patna
const SEO_KEYWORDS = [
  'best banquet hall in Korji Khagaul Patna',
  'Om Sai Palace and Resort Patna',
  'best wedding venue in Khagaul Patna Bihar',
  'banquet hall on Mohammadpur Korji Road Patna',
  'resort wedding venue near Ram Janki Chowk Patna',
  'marriage and reception hall in Korji Patna',
  'engagement and ring ceremony venue in Khagaul Patna',
  'birthday and anniversary banquet hall in Patna 801105',
  'luxury palace wedding venue in Patna Bihar',
  '24 hour open banquet and resort in Patna',
  'best celebration venue near Sarari Khagaul Patna',
  'grand chandelier banquet hall in Patna',
  'family function and party hall in Korji Patna',
  'resort and wedding lawn in Khagaul Patna',
  'trusted banquet hall in Patna since 2019',
  'royal wedding palace on Mohammadpur Korji Rd',
  'best event venue in Korji Patna Bihar',
  'top rated marriage hall in Khagaul Patna',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% matched to Om Sai Palace & Resort
const TOPICS = {
  location: {
    id: 'location',
    text: 'the accessible Patna location: conveniently situated on Mohammadpur Korji Road near Ram Janki Chowk in the Korji / Khagaul area of Patna, Bihar',
    must: /patna|korji|khagaul|mohammadpur|ram janki|chowk|sarari|bihar|801105|location|road|reach/i,
  },
  weddings_receptions: {
    id: 'weddings_receptions',
    text: 'grand weddings and receptions: spacious royal palace-style wedding venue with red-carpet welcome, grand entrance gate and smooth reception arrangements',
    must: /wedding|marriage|shaadi|reception|baraat|mandap|venue|palace|celebration|bride|groom/i,
  },
  palace_banquet_decor: {
    id: 'palace_banquet_decor',
    text: 'stunning palace facade, chandelier banquet hall and floral decor: illuminated white palace exterior, golden ceiling chandelier, floral arches and warm lighting that look grand in photos',
    must: /palace|facade|chandelier|banquet|hall|decor|decoration|lighting|floral|carpet|grand|royal|beautiful/i,
  },
  engagements_prewedding: {
    id: 'engagements_prewedding',
    text: 'engagements, ring ceremonies and pre-wedding functions: vibrant, well-decorated setup for engagement, ring, tilak, haldi and sangeet gatherings',
    must: /engagement|ring|tilak|haldi|mehndi|mehendi|sangeet|ceremony|pre-wedding|ritual|function/i,
  },
  birthdays_anniversaries: {
    id: 'birthdays_anniversaries',
    text: 'birthdays, anniversaries and family celebrations: warm, joyful banquet and resort setting ideal for milestone birthdays, anniversaries and family get-togethers',
    must: /birthday|anniversary|party|family|gathering|milestone|celebration|kids|friends|enjoy/i,
  },
  resort_stay_comfort: {
    id: 'resort_stay_comfort',
    text: 'resort ambiance and guest comfort: clean, spacious resort premises where outstation wedding guests and families can relax comfortably',
    must: /resort|stay|room|rooms|guest|guests|comfortable|clean|spacious|ambience|ambiance|relax/i,
  },
  open_24_hours: {
    id: 'open_24_hours',
    text: '24-hour open event support: round-the-clock availability on Mohammadpur Korji Road so late-night wedding rituals, baraat arrivals and early morning bidai go smoothly without any rush',
    must: /24|24 hours|24x7|late night|night|morning|bidai|anytime|open|hours|timings|rush/i,
  },
  food_hospitality: {
    id: 'food_hospitality',
    text: 'tasty catering and cooperative staff: delicious food arrangements, neat serving counters and polite, attentive staff who look after every guest warmly',
    must: /food|catering|taste|tasty|dinner|lunch|staff|team|behav|polite|friendly|helpful|cooperative|service|hospitality/i,
  },
  parking_space: {
    id: 'parking_space',
    text: 'spacious open courtyard and parking convenience: ample open space for guest movement, baraat entry and easy vehicle parking near Ram Janki Chowk',
    must: /parking|space|spacious|courtyard|open|entry|vehicle|car|convenient|crowd/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted celebration venue in Korji / Khagaul Patna: established since 2019 with a stellar reputation, our family would gladly host future functions here again',
    must: /again|regular|earlier|always|repeat|family|recommend|next|trust|trusted|2019/i,
  },
};

// Frontend om-sai-palace-resort/app/page.js ke exact chip labels (strict single-keyword isolation)
const CHIPS = {
  'Weddings & Receptions': {
    id: 'chip_weddings',
    text: 'grand royal palace wedding and reception celebrations with red-carpet welcome and smooth arrangements',
    must: /wedding|marriage|shaadi|reception|baraat|mandap|palace|venue/i,
    forbid: /birthday|anniversary|kids party|cake/i,
    strictRule: 'Focus strictly on Weddings and Receptions. Do NOT mention birthday parties or anniversaries.',
    personas: [
      'a family host from Patna who organized a grand wedding and reception at Om Sai Palace & Resort, proud of the illuminated palace entrance and smooth arrangements',
      'a wedding guest attending a marriage function in Korji Khagaul who was impressed by the red-carpet welcome, grand hall and warm hospitality',
    ],
    buyerLines: [
      'You hosted a grand wedding and reception celebration here.',
      'You attended a family marriage and reception at Om Sai Palace & Resort.',
    ],
    openers: [
      'start with hosting or attending a wedding and reception at Om Sai Palace & Resort in Patna',
      'start with how grand the illuminated palace entrance and red carpet looked for the wedding',
    ],
    middleFlows: [
      'highlight the royal palace facade, spacious reception hall, warm catering service and smooth late-night wedding coordination',
    ],
    seoKeywords: [
      'best wedding venue in Khagaul Patna Bihar',
      'marriage and reception hall in Korji Patna',
      'Om Sai Palace and Resort Patna',
      'luxury palace wedding venue in Patna Bihar',
    ],
  },
  'Palace Decor & Chandelier Hall': {
    id: 'chip_decor_hall',
    text: 'stunning illuminated white palace facade, golden ceiling chandelier, floral stage decor and red carpet',
    must: /palace|facade|chandelier|banquet|hall|decor|decoration|lighting|floral|carpet|royal|grand/i,
    forbid: /birthday|cake|kids party/i,
    strictRule: 'Focus strictly on the Palace Architecture, Chandelier Banquet Hall, Stage Decor and Lighting. Do NOT mention birthday parties.',
    personas: [
      'someone who loved the grand white palace exterior, dome chandelier and floral stage decorations at Om Sai Palace & Resort, appreciative and observant tone',
      'a photography-loving guest in Patna who admired the warm lighting, red carpet and royal banquet hall ambiance',
    ],
    buyerLines: [
      'You booked the chandelier banquet hall with custom floral stage decor.',
      'You admired the illuminated palace facade and grand banquet interiors during an event.',
    ],
    openers: [
      'start with the stunning illuminated palace facade and golden chandelier hall at Om Sai Palace & Resort',
      'start with how royal the floral stage decor, lighting and red-carpet setup looked',
    ],
    middleFlows: [
      'describe the grand white palace architecture at night, intricate ceiling chandelier and clean, vibrant floral decorations that looked amazing in photos',
    ],
    seoKeywords: [
      'grand chandelier banquet hall in Patna',
      'royal wedding palace on Mohammadpur Korji Rd',
      'best banquet hall in Korji Khagaul Patna',
      'Om Sai Palace and Resort Patna',
    ],
  },
  'Engagements & Ring Ceremonies': {
    id: 'chip_engagements',
    text: 'memorable engagement, ring ceremony, tilak, haldi and sangeet functions with vibrant decor',
    must: /engagement|ring|tilak|haldi|mehndi|mehendi|sangeet|ceremony|pre-wedding|ritual/i,
    forbid: /birthday|cake|kids party/i,
    strictRule: 'Focus strictly on Engagements, Ring Ceremonies, Tilak, Haldi or Sangeet functions. Do NOT mention birthday parties or anniversaries.',
    personas: [
      'a sibling or relative from Patna who celebrated an engagement and ring ceremony here, upbeat and heartfelt tone',
      'a family member hosting a tilak and sangeet function in Korji Khagaul, pleased with the stage setup and hospitality',
    ],
    buyerLines: [
      'You celebrated an engagement and ring ceremony here with family.',
      'You hosted a tilak and sangeet function at Om Sai Palace & Resort.',
    ],
    openers: [
      'start with celebrating an engagement or ring ceremony at Om Sai Palace & Resort',
      'start with how well the stage and banquet hall were arranged for our family tilak and sangeet',
    ],
    middleFlows: [
      'mention how beautifully the engagement stage, lighting and guest seating were arranged so family and friends enjoyed every ritual comfortably',
    ],
    seoKeywords: [
      'engagement and ring ceremony venue in Khagaul Patna',
      'best banquet hall in Korji Khagaul Patna',
      'Om Sai Palace and Resort Patna',
      'best event venue in Korji Patna Bihar',
    ],
  },
  'Birthdays & Anniversaries': {
    id: 'chip_birthdays_anniversary',
    text: 'joyful birthday parties, wedding anniversaries and private family gatherings in a warm banquet setting',
    must: /birthday|anniversary|party|family|gathering|milestone|celebration/i,
    forbid: /baraat|mandap|bidai/i,
    strictRule: 'Focus strictly on Birthday Parties, Anniversaries or Family Get-Togethers. Do NOT mention wedding baraat, mandap, or bidai.',
    personas: [
      'a parent in Patna who hosted a milestone birthday party here and loved the lively decor, tasty food and cooperative staff',
      'a family celebrating a silver jubilee wedding anniversary in Korji Khagaul, warm and appreciative tone',
    ],
    buyerLines: [
      'You hosted a milestone birthday party here with family and friends.',
      'You celebrated a family anniversary gathering at Om Sai Palace & Resort.',
    ],
    openers: [
      'start with hosting a birthday party or anniversary celebration at Om Sai Palace & Resort',
      'start with how nicely the banquet hall was decorated for our family birthday / anniversary function',
    ],
    middleFlows: [
      'highlight the cheerful lighting, clean banquet space, tasty snacks/dinner and polite staff who kept the celebration running effortlessly',
    ],
    seoKeywords: [
      'birthday and anniversary banquet hall in Patna 801105',
      'family function and party hall in Korji Patna',
      'Om Sai Palace and Resort Patna',
      'best event venue in Korji Patna Bihar',
    ],
  },
  'Resort Stay & Ambiance': {
    id: 'chip_resort_stay',
    text: 'comfortable resort ambiance and spacious premises where families and guests can unwind effortlessly',
    must: /resort|stay|room|rooms|guest|guests|comfortable|clean|spacious|ambience|ambiance|relax/i,
  },
  'Open 24 Hours Support': {
    id: 'chip_24_hours',
    text: 'convenient 24-hour open availability for late-night functions and early-morning departures without rush',
    must: /24|24 hours|24x7|late night|night|morning|anytime|open|hours|timings/i,
  },
  'Food & Polite Staff': {
    id: 'chip_food_staff',
    text: 'delicious catering food and polite, cooperative staff behaviour throughout the celebration',
    must: /food|catering|taste|tasty|dinner|lunch|staff|team|behav|polite|friendly|helpful|cooperative|service|hospitality/i,
  },
  'Spacious Courtyard & Parking': {
    id: 'chip_parking',
    text: 'generous open courtyard space and hassle-free parking near Ram Janki Chowk',
    must: /parking|space|spacious|courtyard|open|vehicle|car|convenient|crowd/i,
  },
  'Korji Khagaul Patna': {
    id: 'chip_location',
    text: 'easy-to-reach venue on Mohammadpur Korji Road near Ram Janki Chowk, Korji / Khagaul, Patna',
    must: /patna|korji|khagaul|mohammadpur|ram janki|chowk|sarari|bihar|location|road/i,
  },
};

const ALL_TOPICS = [
  'location', 'weddings_receptions', 'palace_banquet_decor',
  'engagements_prewedding', 'birthdays_anniversaries', 'resort_stay_comfort',
  'open_24_hours', 'food_hospitality', 'parking_space', 'repeat',
];

// Neutral supporting topics safe to pair with ANY event chip
const SUPPORTING_TOPICS = [
  'location', 'resort_stay_comfort', 'open_24_hours', 'food_hospitality', 'parking_space', 'repeat',
];

// Socio-Economic Class Matrix (Patna, Khagaul, Danapur, Phulwari & Bihar family hosts & guests)
const PERSONAS = [
  { id: 'patna_wedding_host', cls: 'upper', text: 'a family host from Patna / Khagaul who booked Om Sai Palace & Resort for a wedding or reception, proud of the grand palace entrance and smooth hospitality' },
  { id: 'korji_local', cls: 'mass', text: 'a local resident from Korji / Khagaul Patna, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'event_celebrant', cls: 'upper', text: 'someone who hosted an engagement, birthday or anniversary celebration on Mohammadpur Korji Road, warm and appreciative of the chandelier hall and food' },
  { id: 'outstation_guest', cls: 'middle', text: 'an outstation relative attending a wedding in Patna who stayed and celebrated at the resort, impressed by the 24-hour support and spacious courtyard' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense guest, few words, says only what stood out about the hall, decor and staff' },
  { id: 'repeat_family', cls: 'middle', text: 'a regular family from Patna who trusts Om Sai Palace & Resort for big occasions because the service and grandeur never disappoint' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like banquet hall, resort, wedding, palace, chandelier, decoration, staff, 24 hours',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the occasion you celebrated (wedding, reception, engagement, ring ceremony, birthday or anniversary)',
  'start with visiting Om Sai Palace & Resort near Ram Janki Chowk on Mohammadpur Korji Road, Patna',
  'start with how grand the illuminated white palace entrance and chandelier banquet hall looked',
  'start with how smooth the 24-hour event support and hospitality felt',
  'start with the tasty food and polite, cooperative staff behaviour',
  'start in the middle of a thought, casually',
  'start with how spacious the courtyard and parking felt for guests',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'mention how stunning the illuminated palace facade, golden ceiling chandelier, floral stage decor and red-carpet entrance looked',
  'highlight how smoothly the wedding, reception or engagement arrangements ran with 24-hour open support',
  'describe the tasty food arrangements, neat serving counters and polite staff who cared for every guest',
  'talk about the spacious resort premises, open courtyard and convenient parking near Ram Janki Chowk in Korji Khagaul',
  'focus on why it feels like one of the grandest yet welcoming banquet and resort venues in Patna',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the Om Sai Palace & Resort team',
  'end by saying you would recommend Om Sai Palace & Resort to families in Patna and Khagaul',
  'end by saying you will definitely book here again for future family celebrations',
  'end with a short plain remark about everyone leaving truly impressed',
  'end with one line about it being a grand royal venue on Mohammadpur Korji Road',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You hosted a grand wedding and reception at Om Sai Palace & Resort.',
  'You celebrated an engagement and ring ceremony in the chandelier banquet hall.',
  'You organized a milestone birthday / anniversary party here with family.',
  'You attended a wedding function and stayed at the resort in Korji Khagaul.',
  'You booked the banquet and courtyard space for a family celebration near Ram Janki Chowk.',
];

// 3 length-varied tone samples per language (short, medium, long feel ke liye)
const EXAMPLES = {
  ENGLISH: [
    'Loved the grand palace look and warm hospitality at Om Sai Palace and Resort in Patna.',
    'Hosted our family engagement near Ram Janki Chowk on Mohammadpur Korji Road, the chandelier banquet hall looked royal, food was delicious and the staff stayed super cooperative.',
    'Booked Om Sai Palace and Resort in the Korji Khagaul area of Patna for my cousin’s wedding and reception, and the entire experience felt truly grand. The illuminated white palace entrance with red carpet and golden ceiling chandelier made every photo look regal. Because the venue operates 24 hours, late-night wedding rituals and guest arrivals went smoothly without any rush. Tasty food, ample courtyard space and very polite staff made it memorable for everyone.',
  ],
  HINGLISH: [
    'korji khagaul patna me palace look aur chandelier banquet hall ekdum shandaar laga.',
    'ram janki chowk ke paas Om Sai Palace and Resort me family engagement function rakha tha, decoration bahut sundar thi, khana tasty mila aur staff ka behaviour bhi polite raha.',
    'mohammadpur korji road par Om Sai Palace and Resort me humne ghar ki shaadi aur reception ka function kiya tha aur sab kuch bahut achhe se manage hua. Raat me white palace gate ki lighting, red carpet aur andar ka bada chandelier hall dekh kar sab guests khush ho gaye. 24 hours open hone ki wajah se der raat tak ke rituals bina kisi tension ke poore hue, khana aur hospitality dono top class rahe.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Master Dynamic Length System (1 to 8 Lines · Forced Tier Rotation) ---- */
const LENGTHS = [
  {
    w: 11,
    lines: 1,
    bucket: 'short',
    min: 9,
    max: 15,
    rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.',
  },
  {
    w: 20,
    lines: 2,
    bucket: 'short',
    min: 16,
    max: 24,
    rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.',
  },
  {
    w: 15,
    lines: 3,
    bucket: 'medium',
    min: 26,
    max: 35,
    rule: 'THREE lines (2 natural sentences, 27 to 34 words total).',
  },
  {
    w: 16,
    lines: 4,
    bucket: 'medium',
    min: 37,
    max: 47,
    rule: 'FOUR lines (3 sentences, 38 to 46 words total).',
  },
  {
    w: 11,
    lines: 5,
    bucket: 'medium',
    min: 49,
    max: 60,
    rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).',
  },
  {
    w: 12,
    lines: 6,
    bucket: 'long',
    min: 62,
    max: 74,
    rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the palace decor, banquet hall, catering and guest comfort.',
  },
  {
    w: 9,
    lines: 7,
    bucket: 'long',
    min: 75,
    max: 88,
    rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full event experience on Mohammadpur Korji Road from the palace entrance and chandelier hall to food, parking and 24-hour staff support.',
  },
  {
    w: 6,
    lines: 8,
    bucket: 'long',
    min: 89,
    max: 105,
    rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt celebration story covering the occasion, illuminated palace look, chandelier banquet hall, catering taste, 24-hour coordination, parking and guest feedback.',
  },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-keyword selection only: sirf chuna hua 1 keyword hi process hoga
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'khana', 'shaadi', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'om', 'sai', 'palace', 'resort', 'patna', 'bihar', 'korji', 'khagaul', 'mohammadpur',
  'road', 'ram', 'janki', 'chowk', 'banquet', 'hall', 'wedding', 'venue', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 120-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Length-Aware + Strict Alignment) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Om Sai Palace & Resort').slice(0, 120);
  const category = String(body.category || 'BANQUET HALL, RESORT & WEDDING VENUE IN PATNA').slice(0, 200);
  const description = String(
    body.description ||
      'Established around 2019 on Mohammadpur Korji Rd, near Ram Janki Chowk in the Korji / Khagaul area of Patna, Bihar (open 24 hours), Om Sai Palace & Resort is a 4.9-star banquet hall, resort and wedding venue with an illuminated white palace facade, golden chandelier hall, red carpet walkway and floral stage decor for weddings, receptions, engagements, birthdays and anniversaries.'
  ).slice(0, 600);
  const city = String(body.city || 'Korji, Khagaul, Patna, Bihar').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isEventChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isEventChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isEventChip
    ? { id: `chip_${activeChip.id}`, cls: 'upper', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isEventChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isEventChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isEventChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real guests typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isEventChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isEventChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Patna / Bihar host or guest on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Venue/event/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You visited or hosted an event at this ${SHOP_WORD} for ${isEventChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isEventChip ? `- STRICT EVENT BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "Om Sai Palace & Resort" or "Om Sai Palace" once naturally.` : '- Do not repeat the full venue name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human host or guest praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- No fake facts: no other banquet hall names, no exact guest capacity numbers (since exact capacity isn't listed publicly), no exact rupee booking prices or per-plate rates, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'Om Sai Palace & Resort'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated occasion.' };
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
