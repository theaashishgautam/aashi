import { ExamModeId } from '../types';

export interface ExamModeProfile {
  id: ExamModeId;
  shortName: string;
  fullName: string;
  focusSummary: string;
  accent: string;
  badgeClass: string;
  newsTopics: string[];
  dailyDeliverables: string[];
}

export const EXAM_MODES: ExamModeProfile[] = [
  {
    id: 'cds',
    shortName: 'CDS',
    fullName: 'UPSC Combined Defence Services',
    focusSummary: 'Defence news, Armed Forces hardware, Past Battles, NCERT GS, English, Elementary Maths & SSB.',
    accent: 'text-amber-300',
    badgeClass: 'bg-amber-500/15 border-amber-500/35 text-amber-300',
    newsTopics: ['Defence & DRDO', 'Armed Forces Exercises', 'Geopolitics', 'Polity & Science'],
    dailyDeliverables: ['Live Defence News', 'Past Battle / Medal Capsule', '3-Min SSB Lecturette', 'CDS Pattern MCQs'],
  },
  {
    id: 'afcat',
    shortName: 'AFCAT',
    fullName: 'Air Force Common Admission Test',
    focusSummary: 'IAF aircraft/missiles, Aviation & Defence GK, Sports/Awards, Reasoning, Arithmetic & AFSB.',
    accent: 'text-sky-300',
    badgeClass: 'bg-sky-500/15 border-sky-500/35 text-sky-300',
    newsTopics: ['IAF & Aviation', 'Missiles & Air Defence', 'Sports & Awards', 'Military Aptitude'],
    dailyDeliverables: ['IAF Jets & Missiles Fact', 'Live Defence Current Affairs', 'AFSB Lecturette', 'Rapid GK Drill'],
  },
  {
    id: 'capf',
    shortName: 'CAPF (AC)',
    fullName: 'UPSC CAPF Assistant Commandant',
    focusSummary: 'Internal Security, Border Forces (CRPF/BSF/CISF/ITBP/SSB), UPSC-level GS + Paper II Essays & Reports.',
    accent: 'text-emerald-300',
    badgeClass: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300',
    newsTopics: ['Internal Security', 'Border Management', 'Polity & Governance', 'CAPF Forces'],
    dailyDeliverables: ['Security & Polity Feed', 'CAPF Paper-II Essay / Argument', 'Border & Force Capsule', 'GS Practice'],
  },
  {
    id: 'upsc',
    shortName: 'UPSC CSE',
    fullName: 'UPSC Civil Services (Prelims + Mains)',
    focusSummary: 'Deep Editorial analysis, Polity/SC Judgments, Economy, IR, Environment, Sci-Tech & GS I–IV Mains.',
    accent: 'text-indigo-300',
    badgeClass: 'bg-indigo-500/15 border-indigo-500/35 text-indigo-300',
    newsTopics: ['Polity & Parliament', 'Supreme Court', 'Economy & RBI', 'IR & Environment'],
    dailyDeliverables: ['National & Editorial Feed', 'GS I–IV Tagged Issue Brief', 'Mains Answer Prompt', 'Prelims MCQs'],
  },
  {
    id: 'ssc',
    shortName: 'SSC',
    fullName: 'SSC CGL / CHSL / CPO',
    focusSummary: 'One-liner Current Affairs, Static GK (Amendments, Dances, Parks, Rivers), Schemes, Speed Quant & English.',
    accent: 'text-fuchsia-300',
    badgeClass: 'bg-fuchsia-500/15 border-fuchsia-500/35 text-fuchsia-300',
    newsTopics: ['One-Liner Current Affairs', 'Appointments & Awards', 'Govt Schemes', 'Sports & Static GK'],
    dailyDeliverables: ['One-Liner News Capsule', 'Static GK Cheat Sheet', 'Speed Fact MCQs', 'Vocab & Idioms'],
  },
  {
    id: 'nda',
    shortName: 'NDA',
    fullName: 'UPSC National Defence Academy',
    focusSummary: 'Tri-Service fundamentals, Defence awareness, GAT Science/GS, Maths & SSB officer-like qualities.',
    accent: 'text-orange-300',
    badgeClass: 'bg-orange-500/15 border-orange-500/35 text-orange-300',
    newsTopics: ['Armed Forces Basics', 'Science & Space', 'Military History', 'SSB Prep'],
    dailyDeliverables: ['Defence Hardware Fact', 'Battle Spotlight', 'SSB Lecturette', 'GAT MCQs'],
  },
  {
    id: 'banking',
    shortName: 'Banking/RBI',
    fullName: 'IBPS PO / SBI PO / RBI Grade B',
    focusSummary: 'RBI Monetary Policy, Banking & Financial Awareness, Mergers, Indices, Union Budget & Economic Survey.',
    accent: 'text-teal-300',
    badgeClass: 'bg-teal-500/15 border-teal-500/35 text-teal-300',
    newsTopics: ['RBI & Monetary Policy', 'Banking & Markets', 'Govt Schemes & GDP', 'Regulatory News'],
    dailyDeliverables: ['Financial & RBI Feed', 'Banking Term Capsule', 'Economic Indices', 'GA Practice'],
  },
  {
    id: 'placement',
    shortName: 'Placements',
    fullName: 'Software Engineering Placements',
    focusSummary: 'DSA patterns, System Design basics, Core CS (OS/DBMS/CN/OOPS), Projects & Tech industry trends.',
    accent: 'text-cyan-300',
    badgeClass: 'bg-cyan-500/15 border-cyan-500/35 text-cyan-300',
    newsTopics: ['Tech & AI Engineering', 'DSA Patterns', 'Core CS Fundamentals', 'Interview Prep'],
    dailyDeliverables: ['Tech Industry Feed', 'Core CS Capsule', 'DSA Daily Block', 'CS Interview MCQs'],
  },
];

export interface DefenceHardwareItem {
  id: string;
  category: 'Fighter Jets & Aircraft' | 'Missiles & Air Defence' | 'Navy Ships & Submarines' | 'Helicopters & Army';
  name: string;
  origin: string;
  service: 'IAF' | 'Indian Navy' | 'Indian Army' | 'Tri-Service';
  specs: string;
  examFacts: string[];
}

export const DEFENCE_HARDWARE: DefenceHardwareItem[] = [
  {
    id: 'hw-rafale',
    category: 'Fighter Jets & Aircraft',
    name: 'Dassault Rafale (4.5 Gen Omnirole)',
    origin: 'France (Dassault Aviation)',
    service: 'IAF',
    specs: 'Max Speed: Mach 1.8 · Combat Radius: 1,850 km · Twin Snecma M88 engines',
    examFacts: [
      '36 jets inducted in IAF: No. 17 Squadron "Golden Arrows" (Ambala) & No. 101 Squadron "Falcons" (Hasimara).',
      'Armed with Meteor BVRAAM (>150 km), SCALP cruise missile (>300 km), and HAMMER precision munitions.',
      'Indian Navy also selected 26 Rafale-M (Marine) jets for INS Vikrant.',
    ],
  },
  {
    id: 'hw-tejas',
    category: 'Fighter Jets & Aircraft',
    name: 'HAL Tejas Mk1A (LCA)',
    origin: 'India (ADA / HAL)',
    service: 'IAF',
    specs: 'Single-engine Delta-wing · Max Speed: Mach 1.6 · GE F404-IN20 engine',
    examFacts: [
      'Indigenously designed Light Combat Aircraft replacing aging MiG-21 squadrons.',
      'Mk1A upgrades include AESA Radar (Uttam/ELM-2052), Electronic Warfare suite, BVR Astra missile & mid-air refueling.',
      'First squadron: No. 45 Squadron "Flying Daggers" (Sulur).',
    ],
  },
  {
    id: 'hw-su30',
    category: 'Fighter Jets & Aircraft',
    name: 'Sukhoi Su-30MKI (Air Superiority)',
    origin: 'Russia / License-built by HAL India',
    service: 'IAF',
    specs: 'Twin-engine Thrust-Vectoring · Max Speed: Mach 2.0 · Range: 3,000 km',
    examFacts: [
      'Backbone of IAF (~260+ jets); "MKI" stands for Modernizirovannyi Kommercheskiy Indiski.',
      'Capable of launching the air-launched BrahMos-A supersonic cruise missile.',
      'Undergoing indigenous "Super Sukhoi" upgrade with Virupaksha AESA radar.',
    ],
  },
  {
    id: 'hw-c295',
    category: 'Fighter Jets & Aircraft',
    name: 'Airbus C-295 Tactical Transport',
    origin: 'Spain / Made in India (Tata–Airbus Vadodara)',
    service: 'IAF',
    specs: 'Payload: 9.25 tonnes · Short Take-off & Landing (STOL) on unpaved strips',
    examFacts: [
      '56 aircraft procured (16 fly-away from Spain, 40 manufactured in Vadodara, Gujarat by Tata Advanced Systems).',
      'First private-sector military aircraft Final Assembly Line (FAL) in India; replaces Avro-748.',
    ],
  },
  {
    id: 'hw-brahmos',
    category: 'Missiles & Air Defence',
    name: 'BrahMos Supersonic Cruise Missile',
    origin: 'India–Russia JV (DRDO + NPO Mashinostroyenia)',
    service: 'Tri-Service',
    specs: 'Speed: Mach 2.8–3.0 · Range: 290 km (extended variants 450–800 km) · Fire-and-forget',
    examFacts: [
      'Named after Brahmaputra + Moskva rivers; world\'s fastest operational supersonic cruise missile.',
      'Two-stage propulsion: Solid booster + Liquid ramjet sustainer.',
      'India exported BrahMos coastal batteries to the Philippines (first major defence export milestone).',
    ],
  },
  {
    id: 'hw-agni5',
    category: 'Missiles & Air Defence',
    name: 'Agni-V (ICBM with MIRV)',
    origin: 'India (DRDO)',
    service: 'Tri-Service',
    specs: 'Range: 5,000+ km · 3-stage Solid Fuel · Road-mobile canisterised',
    examFacts: [
      'Mission Divyastra (March 2024) demonstrated MIRV (Multiple Independently Targetable Re-entry Vehicle) tech.',
      'Operated by the Strategic Forces Command (SFC) as part of India\'s Credible Minimum Deterrence.',
    ],
  },
  {
    id: 'hw-s400',
    category: 'Missiles & Air Defence',
    name: 'S-400 Triumf ("Sudarshan Chakra")',
    origin: 'Russia (Almaz-Antey)',
    service: 'IAF',
    specs: 'Detection: 600 km · Engagement: 40–400 km (4 layered missile types)',
    examFacts: [
      'India procured 5 squadrons; named "Sudarshan Chakra" by IAF.',
      'Can track up to 300 targets and simultaneously engage 36 aircraft, UAVs, cruise & ballistic missiles.',
    ],
  },
  {
    id: 'hw-akash',
    category: 'Missiles & Air Defence',
    name: 'Akash & Akash-NG SAM',
    origin: 'India (DRDO / BDL)',
    service: 'Tri-Service',
    specs: 'Range: 25–30 km (Akash-NG up to 70 km) · Speed: Mach 2.5 · Rajendra Radar',
    examFacts: [
      'Indigenous medium-range Surface-to-Air Missile capable of engaging 4 targets simultaneously with a single firing unit.',
      'Exported to Armenia — huge Make-in-India defence milestone.',
    ],
  },
  {
    id: 'hw-astra',
    category: 'Missiles & Air Defence',
    name: 'Astra Mk-1 / Mk-2 BVRAAM',
    origin: 'India (DRDO)',
    service: 'IAF',
    specs: 'Beyond Visual Range Air-to-Air Missile · Speed: Mach 4.5 · Range: 110 km (Mk-2 ~160 km)',
    examFacts: [
      'India\'s first indigenous BVRAAM integrated on Su-30MKI and Tejas.',
    ],
  },
  {
    id: 'hw-vikrant',
    category: 'Navy Ships & Submarines',
    name: 'INS Vikrant (IAC-1)',
    origin: 'India (Cochin Shipyard Ltd)',
    service: 'Indian Navy',
    specs: 'Displacement: 45,000 tonnes · STOBAR Carrier · 30 aircraft air wing',
    examFacts: [
      'India\'s first indigenously built aircraft carrier (commissioned Sept 2, 2022) — made India the 6th nation to build 40,000+ tonne carriers.',
      'Motto: "Jayema Sam Yudhi Sprdhah" (I defeat those who fight against me, from Rigveda).',
    ],
  },
  {
    id: 'hw-arihant',
    category: 'Navy Ships & Submarines',
    name: 'INS Arihant & INS Arighaat (SSBN)',
    origin: 'India (Ship Building Centre, Visakhapatnam)',
    service: 'Indian Navy',
    specs: 'Nuclear-powered Ballistic Missile Submarine · 83 MW Pressurized Water Reactor',
    examFacts: [
      'Completes India\'s Nuclear Triad (Land: Agni, Air: Fighter jets, Sea: Arihant-class SSBNs).',
      'Armed with K-15 Sagarika (750 km) and K-4 (3,500 km) SLBMs.',
    ],
  },
  {
    id: 'hw-kalvari',
    category: 'Navy Ships & Submarines',
    name: 'Project-75 Kalvari-Class (Scorpene)',
    origin: 'France (Naval Group) / Built by MDL Mumbai',
    service: 'Indian Navy',
    specs: 'Diesel-Electric Attack Submarines (6 boats)',
    examFacts: [
      'All 6 submarines: INS Kalvari, Khanderi, Karanj, Vela, Vagir, and Vagsheer.',
      'Being fitted with DRDO\'s indigenous Air Independent Propulsion (AIP) for longer underwater endurance.',
    ],
  },
  {
    id: 'hw-prachand',
    category: 'Helicopters & Army',
    name: 'HAL LCH Prachand',
    origin: 'India (HAL)',
    service: 'Tri-Service',
    specs: 'Light Combat Helicopter · Service Ceiling: 6,500 m (21,300 ft)',
    examFacts: [
      'World\'s ONLY dedicated attack helicopter capable of landing and taking off at Siachen Glacier altitudes (>5,000 m) with full weapons.',
      'Inducted into both IAF (No. 143 HU "Dhanush") and Indian Army Aviation Corps.',
    ],
  },
  {
    id: 'hw-pinaka',
    category: 'Helicopters & Army',
    name: 'Pinaka Multi-Barrel Rocket System',
    origin: 'India (DRDO / ARDE Pune)',
    service: 'Indian Army',
    specs: '12 rockets in 44 seconds · Range: 40 km (Mk-I) to 75+ km (Guided Pinaka)',
    examFacts: [
      'Named after Lord Shiva\'s bow; proved devastating during the 1999 Kargil War.',
      'Exported to Armenia; also evaluated by France.',
    ],
  },
];

export interface PastBattleItem {
  id: string;
  year: string;
  name: string;
  war: string;
  heroesAndMedals: string;
  summary: string;
  examAndSsbPoints: string[];
}

export const PAST_BATTLES: PastBattleItem[] = [
  {
    id: 'bat-badgam',
    year: 'Nov 1947',
    name: 'Battle of Badgam',
    war: 'Indo-Pak War 1947–48',
    heroesAndMedals: 'Major Somnath Sharma (4 Kumaon) — India\'s FIRST Param Vir Chakra (Posthumous)',
    summary:
      'A single company of 4 Kumaon held off ~700 tribal raiders advancing toward Srinagar airfield despite Major Sharma having a plastered arm.',
    examAndSsbPoints: [
      'Famous last message: "The enemies are only 50 yards from us. We are heavily outnumbered... I will not withdraw an inch but will fight to our last man and our last round."',
      'Saved Srinagar airfield, allowing Indian troops to airlift and secure Kashmir.',
    ],
  },
  {
    id: 'bat-rezangla',
    year: 'Nov 18, 1962',
    name: 'Battle of Rezang La',
    war: 'Sino-Indian War 1962',
    heroesAndMedals: 'Major Shaitan Singh (13 Kumaon, Charlie Company) — Param Vir Chakra (Posthumous)',
    summary:
      '120 Ahir soldiers of 13 Kumaon at 16,400 ft in Ladakh defended Chushul airfield against thousands of PLA troops in freezing sub-zero conditions.',
    examAndSsbPoints: [
      '114 out of 120 Indian soldiers fought to the last bullet; prevented Chinese capture of Chushul.',
      'Classic SSB example of leadership from the front and indomitable morale.',
    ],
  },
  {
    id: 'bat-asaluttar',
    year: 'Sept 8–10, 1965',
    name: 'Battle of Asal Uttar',
    war: 'Indo-Pak War 1965',
    heroesAndMedals: 'CQMH Abdul Hamid (4 Grenadiers) — Param Vir Chakra (Posthumous)',
    summary:
      'Largest tank battle since WWII: Indian forces flooded sugarcane fields in Tarn Taran, trapping Pakistan\'s prized Patton tanks in a horseshoe ambush.',
    examAndSsbPoints: [
      'Over 97 Pakistani Patton tanks destroyed/captured — area became known as "Patton Nagar".',
      'Abdul Hamid destroyed multiple Patton tanks using a jeep-mounted 106mm recoilless rifle.',
    ],
  },
  {
    id: 'bat-longewala',
    year: 'Dec 4–7, 1971',
    name: 'Battle of Longewala',
    war: 'Indo-Pak War 1971',
    heroesAndMedals: 'Major Kuldip Singh Chandpuri (23 Punjab) — Maha Vir Chakra',
    summary:
      '120 Indian soldiers held an isolated Rajasthan desert post all night against 2,000+ Pakistani troops and 45 tanks until IAF Hunter aircraft decimated the armoured column at dawn.',
    examAndSsbPoints: [
      'Textbook example of Army–IAF jointness (airpower destroying exposed armour).',
    ],
  },
  {
    id: 'bat-basantar',
    year: 'Dec 4–16, 1971',
    name: 'Battle of Basantar (Shakargarh)',
    war: 'Indo-Pak War 1971',
    heroesAndMedals: '2/Lt Arun Khetarpal (17 Poona Horse) & Major Hoshiar Singh (3 Grenadiers) — Param Vir Chakra',
    summary:
      'Fierce armoured battle across the Basantar river bridgehead; 21-year-old Arun Khetarpal refused to abandon his burning tank "Famagusta" and knocked out 10 enemy tanks.',
    examAndSsbPoints: [
      'Last words: "No Sir, I will not abandon my tank. My main gun is still working and I will get these bastards."',
      'Youngest officer PVC awardee (age 21).',
    ],
  },
  {
    id: 'bat-trident',
    year: 'Dec 4, 1971',
    name: 'Operation Trident & Operation Python',
    war: 'Indo-Pak War 1971 (Naval)',
    heroesAndMedals: 'Cmde Babru Bhan Yadav (MVC) — Indian Navy Missile Boat Squadron',
    summary:
      'Indian Navy Osa-class missile boats (INS Nipat, Nirghat, Veer) raided Karachi harbour using Styx anti-ship missiles, sinking PNS Khaibar and burning Karachi fuel storage tanks.',
    examAndSsbPoints: [
      'India celebrates **Navy Day on December 4** every year to commemorate Operation Trident.',
      'Zero Indian casualties during Operation Trident.',
    ],
  },
  {
    id: 'bat-meghdoot',
    year: 'April 13, 1984',
    name: 'Operation Meghdoot (Siachen)',
    war: 'Siachen Conflict',
    heroesAndMedals: 'Col Narendra "Bull" Kumar (expedition) & 4 Kumaon / Ladakh Scouts',
    summary:
      'Pre-emptive Indian military operation to secure the Saltoro Ridge & Siachen Glacier — the world\'s highest battlefield (~20,000 ft) — days before Pakistan\'s planned Operation Ababeel.',
    examAndSsbPoints: [
      'Siachen Day is observed on April 13; Bana Top is named after Nb Sub Bana Singh (PVC, 1987 Op Rajiv).',
    ],
  },
  {
    id: 'bat-kargil',
    year: 'May–July 1999',
    name: 'Operation Vijay & Safed Sagar (Kargil)',
    war: 'Kargil War 1999',
    heroesAndMedals: 'Capt Vikram Batra, Lt Manoj Pandey, Grenadier Yogendra Singh Yadav, Rifleman Sanjay Kumar — 4 PVCs',
    summary:
      'High-altitude assaults on Tololing, Point 4875, Point 5140, and Tiger Hill to evict intruders from NH-1D overlooking Dras, Kargil, and Batalik.',
    examAndSsbPoints: [
      'IAF air campaign was codenamed **Operation Safed Sagar**; Navy deterrence was **Operation Talwar**.',
      '**Kargil Vijay Diwas** is observed every year on **July 26**.',
    ],
  },
];

export const TRISERVICE_RANKS = [
  { level: 1, army: 'Field Marshal (5-Star)', navy: 'Admiral of the Fleet', iaf: 'Marshal of the Air Force' },
  { level: 2, army: 'General (COAS)', navy: 'Admiral (CNS)', iaf: 'Air Chief Marshal (CAS)' },
  { level: 3, army: 'Lieutenant General', navy: 'Vice Admiral', iaf: 'Air Marshal' },
  { level: 4, army: 'Major General', navy: 'Rear Admiral', iaf: 'Air Vice Marshal' },
  { level: 5, army: 'Brigadier', navy: 'Commodore', iaf: 'Air Commodore' },
  { level: 6, army: 'Colonel', navy: 'Captain', iaf: 'Group Captain' },
  { level: 7, army: 'Lieutenant Colonel', navy: 'Commander', iaf: 'Wing Commander' },
  { level: 8, army: 'Major', navy: 'Lieutenant Commander', iaf: 'Squadron Leader' },
  { level: 9, army: 'Captain', navy: 'Lieutenant', iaf: 'Flight Lieutenant' },
  { level: 10, army: 'Lieutenant', navy: 'Sub-Lieutenant', iaf: 'Flying Officer' },
];

export const MILITARY_COMMANDS = [
  { service: 'Army', name: 'Northern Command', hq: 'Udhampur (J&K)' },
  { service: 'Army', name: 'Western Command', hq: 'Chandimandir (Haryana)' },
  { service: 'Army', name: 'South Western Command', hq: 'Jaipur (Rajasthan)' },
  { service: 'Army', name: 'Southern Command', hq: 'Pune (Maharashtra)' },
  { service: 'Army', name: 'Central Command', hq: 'Lucknow (UP)' },
  { service: 'Army', name: 'Eastern Command', hq: 'Kolkata (West Bengal)' },
  { service: 'Army', name: 'ARTRAC (Training)', hq: 'Shimla (HP)' },
  { service: 'IAF', name: 'Western Air Command', hq: 'New Delhi' },
  { service: 'IAF', name: 'South Western Air Command', hq: 'Gandhinagar (Gujarat)' },
  { service: 'IAF', name: 'Central Air Command', hq: 'Prayagraj (UP)' },
  { service: 'IAF', name: 'Eastern Air Command', hq: 'Shillong (Meghalaya)' },
  { service: 'IAF', name: 'Southern Air Command', hq: 'Thiruvananthapuram (Kerala)' },
  { service: 'IAF', name: 'Training Command', hq: 'Bengaluru (Karnataka)' },
  { service: 'IAF', name: 'Maintenance Command', hq: 'Nagpur (Maharashtra)' },
  { service: 'Navy', name: 'Western Naval Command', hq: 'Mumbai' },
  { service: 'Navy', name: 'Eastern Naval Command', hq: 'Visakhapatnam' },
  { service: 'Navy', name: 'Southern Naval Command', hq: 'Kochi (Training)' },
  { service: 'Joint', name: 'Andaman & Nicobar Command (ANC)', hq: 'Sri Vijaya Puram (Port Blair)' },
];

export const GALLANTRY_MEDALS = [
  {
    name: 'Param Vir Chakra (PVC)',
    category: 'Wartime (Highest)',
    order: 1,
    fact: 'Designed by Savitri Khanolkar (Indra\'s Vajra). 21 recipients so far; 1st: Maj Somnath Sharma (1947).',
  },
  {
    name: 'Ashoka Chakra (AC)',
    category: 'Peacetime (Highest)',
    order: 2,
    fact: 'Highest peacetime gallantry award for valour away from the battlefield (e.g., counter-terror ops).',
  },
  {
    name: 'Maha Vir Chakra (MVC)',
    category: 'Wartime (2nd)',
    order: 3,
    fact: 'Second-highest wartime gallantry award in the face of the enemy (land, sea, or air).',
  },
  {
    name: 'Kirti Chakra (KC)',
    category: 'Peacetime (2nd)',
    order: 4,
    fact: 'Peacetime equivalent of Maha Vir Chakra; awarded to civilians and military personnel.',
  },
  {
    name: 'Vir Chakra (VrC)',
    category: 'Wartime (3rd)',
    order: 5,
    fact: 'Third-highest wartime gallantry medal; Gp Capt Abhinandan Varthaman received VrC (2019).',
  },
  {
    name: 'Shaurya Chakra (SC)',
    category: 'Peacetime (3rd)',
    order: 6,
    fact: 'Peacetime equivalent of Vir Chakra for conspicuous gallantry.',
  },
];

export const JOINT_EXERCISES = [
  { name: 'Yudh Abhyas & Vajra Prahar', country: 'USA', service: 'Army / Special Forces' },
  { name: 'Malabar', country: 'USA, Japan, Australia (QUAD)', service: 'Navy' },
  { name: 'Garuda / Varuna / Shakti', country: 'France', service: 'IAF / Navy / Army' },
  { name: 'Dharma Guardian & Veer Guardian', country: 'Japan', service: 'Army & IAF' },
  { name: 'Surya Kiran', country: 'Nepal', service: 'Army' },
  { name: 'SIMBEX & Agni Warrior', country: 'Singapore', service: 'Navy & Army' },
  { name: 'INDRA', country: 'Russia', service: 'Tri-Service' },
  { name: 'Ajeya Warrior & Konkan', country: 'United Kingdom', service: 'Army & Navy' },
  { name: 'Mitra Shakti & SLINEX', country: 'Sri Lanka', service: 'Army & Navy' },
  { name: 'Tarang Shakti', country: 'Multilateral (Hosted by India)', service: 'IAF (India\'s largest air exercise)' },
  { name: 'Kazind / Dustlik / Khanjar', country: 'Kazakhstan / Uzbekistan / Kyrgyzstan', service: 'Army' },
  { name: 'Sampriti & Bongosagar', country: 'Bangladesh', service: 'Army & Navy' },
];

export const CAPF_FORCES = [
  { force: 'BSF (Border Security Force)', raised: '1965', role: 'Guards Indo-Pakistan & Indo-Bangladesh borders ("First Line of Defence").', motto: 'Duty Unto Death' },
  { force: 'CRPF (Central Reserve Police Force)', raised: '1939', role: 'Largest CAPF; Internal Security, LWE/Naxal ops, J&K counter-insurgency, RAF & CoBRA.', motto: 'Service and Loyalty' },
  { force: 'CISF (Central Industrial Security Force)', raised: '1969', role: 'Protects airports, metro networks, nuclear/space installations & PSUs.', motto: 'Protection and Security' },
  { force: 'ITBP (Indo-Tibetan Border Police)', raised: '1962', role: 'Guards 3,488 km India–China LAC; high-altitude mountain warfare experts.', motto: 'Shaurya – Dridhata – Karma Nishtha' },
  { force: 'SSB (Sashastra Seema Bal)', raised: '1963', role: 'Guards Indo-Nepal & Indo-Bhutan open borders.', motto: 'Service, Security and Brotherhood' },
  { force: 'Assam Rifles', raised: '1835', role: 'Oldest paramilitary ("Sentinels of the North East"); guards Indo-Myanmar border (Admin: MHA, Ops: Army).', motto: 'Friends of the Hill People' },
];

export interface KnowledgeCapsule {
  id: string;
  examModes: ExamModeId[];
  category: string;
  title: string;
  keyPoints: string[];
  examTip: string;
}

export const MULTI_EXAM_CAPSULES: KnowledgeCapsule[] = [
  {
    id: 'cap-upsc-basic',
    examModes: ['upsc', 'capf', 'cds'],
    category: 'GS-II Polity',
    title: 'Basic Structure Doctrine & Key Landmark Judgments',
    keyPoints: [
      'Kesavananda Bharati (1973, 13-judge bench): Parliament can amend Constitution under Art 368, but cannot alter its "Basic Structure".',
      'Minerva Mills (1980): Harmony between Fundamental Rights (Part III) and DPSPs (Part IV) is Basic Structure.',
      'S.R. Bommai (1994): Judicial review of President\'s Rule (Art 356); Secularism & Federalism are Basic Structure.',
      'Puttaswamy (2017): Right to Privacy is a Fundamental Right under Article 21.',
    ],
    examTip: 'Asked repeatedly in UPSC Prelims, CDS GK, and CAPF Paper I & II.',
  },
  {
    id: 'cap-upsc-ir',
    examModes: ['upsc', 'capf', 'cds', 'afcat'],
    category: 'GS-II IR & Strategic',
    title: 'India\'s Indo-Pacific & Multilateral Groupings',
    keyPoints: [
      'QUAD: India, USA, Japan, Australia — Free, open & inclusive Indo-Pacific + maritime domain awareness (IPMDA).',
      'BRICS+: Expanded beyond Brazil, Russia, India, China, South Africa to include Egypt, Ethiopia, Iran, UAE, Indonesia.',
      'SCO (Shanghai Cooperation Organisation): Regional security, RATS counter-terrorism; India joined full member in 2017.',
      'IMEC (India-Middle East-Europe Corridor): Strategic rail-port connectivity corridor launched at G20 New Delhi.',
    ],
    examTip: 'Great material for both UPSC GS-II Mains and SSB Group Discussions / Lecturettes.',
  },
  {
    id: 'cap-ssc-amendments',
    examModes: ['ssc', 'cds', 'upsc', 'capf'],
    category: 'Static GK · Polity',
    title: 'High-Frequency Constitutional Amendments (Must Memorize)',
    keyPoints: [
      '42nd (1976 — Mini Constitution): Added Socialist, Secular, Integrity to Preamble; Fundamental Duties (Art 51A, Swaran Singh Committee).',
      '44th (1978): Right to Property moved from FR to Legal Right (Art 300A); "Armed Rebellion" replaced "Internal Disturbance" in Art 352.',
      '61st (1988): Reduced voting age from 21 to 18 years.',
      '73rd & 74th (1992): Panchayati Raj (11th Schedule) & Municipalities (12th Schedule).',
      '86th (2002): Right to Education (Art 21A) for ages 6–14.',
      '101st (2016): GST (Art 279A GST Council) | 106th (2023): Nari Shakti Vandan Adhiniyam (33% Women\'s Reservation).',
    ],
    examTip: 'Guaranteed 1–2 direct marks in SSC CGL/CHSL and CDS GK.',
  },
  {
    id: 'cap-ssc-parks',
    examModes: ['ssc', 'afcat', 'cds', 'upsc'],
    category: 'Static GK · Geography',
    title: 'Ramsar Sites, National Parks & Tiger Reserves Snapshot',
    keyPoints: [
      'First National Park of India: Jim Corbett NP (1936, Uttarakhand — originally Hailey NP).',
      'Only floating National Park in the world: Keibul Lamjao NP (Loktak Lake, Manipur — home to Sangai brow-antlered deer).',
      'Largest NP: Hemis NP (Ladakh, Snow Leopard) | Smallest NP: South Button Island NP (Andaman & Nicobar).',
      'Project Tiger (1973) & Project Elephant (1992) — India hosts ~75% of the world\'s wild tiger population.',
    ],
    examTip: 'Frequently tested in AFCAT GK, SSC Static GK, and UPSC Environment.',
  },
  {
    id: 'cap-banking-rbi',
    examModes: ['banking', 'upsc', 'ssc'],
    category: 'Economy & RBI',
    title: 'RBI Monetary Policy Tools (Repo, CRR, SLR, OMO)',
    keyPoints: [
      'MPC (Monetary Policy Committee): 6 members (3 RBI + 3 Govt), chaired by RBI Governor; inflation target 4% ± 2%.',
      'Repo Rate: Short-term rate at which commercial banks borrow from RBI against G-Secs (controls inflation/liquidity).',
      'CRR (Cash Reserve Ratio): Mandatory % of NDTL kept as cash with RBI (earns 0% interest).',
      'SLR (Statutory Liquidity Ratio): % of NDTL banks keep with themselves in cash, gold, or approved G-Secs.',
      'SDF (Standing Deposit Facility): Collateral-free liquidity absorption floor introduced by RBI in 2022.',
    ],
    examTip: 'Core pillar for RBI Grade B, SBI/IBPS PO, and UPSC GS-III Economy.',
  },
  {
    id: 'cap-placement-cs',
    examModes: ['placement'],
    category: 'Core CS · Interviews',
    title: 'Must-Know OS, DBMS & CN Placement Interview Sheet',
    keyPoints: [
      'OS: Process vs Thread, 4 Deadlock conditions (Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait), Paging vs Segmentation, Virtual Memory.',
      'DBMS: ACID properties, Normalization (1NF→BCNF), B+ Tree indexing, SQL Joins vs Window Functions, Isolation levels (Dirty/Phantom reads).',
      'CN: OSI 7 layers vs TCP/IP, TCP 3-way handshake vs UDP, HTTP/HTTPS TLS handshake, DNS resolution flow.',
      'DSA Rule: Master patterns (Sliding Window, Two Pointers, Binary Search on Answer, Monotonic Stack, BFS/DFS, Topo Sort, 1D/2D DP) rather than memorizing random questions.',
    ],
    examTip: 'Pair 1 Core CS concept with 2 DSA problems daily for campus placements.',
  },
];

export interface LecturetteTopic {
  id: string;
  title: string;
  tier: 'High' | 'Medium' | 'Defence';
  modes: ExamModeId[];
  openingHook: string;
  corePoints: string[];
  indiaAngle: string;
  conclusion: string;
}

export const LECTURETTE_BANK: LecturetteTopic[] = [
  {
    id: 'lec-theaterisation',
    title: 'Theaterisation of the Indian Armed Forces',
    tier: 'Defence',
    modes: ['cds', 'afcat', 'nda', 'capf'],
    openingHook:
      'Modern wars are fought seamlessly across land, sea, air, cyber, and space — making jointness not optional, but survival.',
    corePoints: [
      'Current structure has 17 single-service commands (7 Army, 7 IAF, 3 Navy) + 2 joint commands, causing duplication of logistics and slower decision loops.',
      'Proposed Integrated Theatre Commands (Northern, Western, Maritime) place tri-service assets under one Theatre Commander for unified warfighting.',
      'Key challenges: Inter-service doctrinal alignment, scarce IAF fighter squadron numbers, and clear chain of command under the CDS (Chief of Defence Staff).',
    ],
    indiaAngle:
      'Essential for India\'s two-front contingency and rapid deterrence along the LAC and Indian Ocean Region.',
    conclusion:
      'Phased, consensus-driven theaterisation backed by joint training and indigenous C4ISR will multiply India\'s combat power without ballooning budgets.',
  },
  {
    id: 'lec-atmanirbhar',
    title: 'Atmanirbhar Bharat in Defence Manufacturing',
    tier: 'Defence',
    modes: ['cds', 'afcat', 'nda', 'upsc'],
    openingHook:
      'A nation that imports its weapons rents its strategic autonomy; true sovereignty demands indigenous defence manufacturing.',
    corePoints: [
      'Positive Indigenisation Lists banned import of 500+ military items, pushing orders to Indian DPSUs and private players (Tata, L&T, Bharat Forge, startups via iDEX).',
      'Major breakthroughs: INS Vikrant, Tejas Mk1A, LCH Prachand, Akash SAM, BrahMos exports to the Philippines, and Pinaka exports.',
      'Remaining bottleneck: Jet aero-engine metallurgy (Kaveri/AMCA engine), semiconductors, and faster DRDO-to-induction timelines.',
    ],
    indiaAngle:
      'India\'s defence exports crossed ₹21,000+ crore — shifting from world\'s top importer toward a credible net exporter.',
    conclusion:
      'Sustained R&D funding, private-sector integration, and predictable multi-year orders will make India a global defence hub by 2035.',
  },
  {
    id: 'lec-drone-warfare',
    title: 'Drone & AI Warfare: Changing Face of Modern Conflict',
    tier: 'High',
    modes: ['cds', 'afcat', 'nda', 'capf', 'upsc'],
    openingHook:
      'Recent conflicts proved that a ₹5-lakh loitering munition can neutralize a ₹40-crore main battle tank — rewriting military economics.',
    corePoints: [
      'Swarm drones, FPV kamikaze drones, and ISR UAVs provide persistent surveillance and low-cost precision strike.',
      'Counter-UAS systems (jammers, directed-energy lasers, anti-drone radars) are now mandatory for every forward post and airbase.',
      'AI accelerates target recognition, predictive maintenance, and electronic warfare — while raising ethical questions on autonomous lethal systems.',
    ],
    indiaAngle:
      'India is inducting MQ-9B Predator drones, indigenous Tapas/Archer UAVs, Nagastra-1 loitering munitions, and DRDO D4 anti-drone systems.',
    conclusion:
      'Victory in future wars belongs to forces that blend human leadership with affordable, mass-produced autonomous systems.',
  },
  {
    id: 'lec-agnipath',
    title: 'Agnipath Scheme: Pros, Concerns & Way Forward',
    tier: 'Defence',
    modes: ['cds', 'afcat', 'nda', 'capf'],
    openingHook:
      'Balancing a youthful combat profile with deep technical expertise and national pension sustainability is the core challenge of Agnipath.',
    corePoints: [
      'Merits: Lowers average soldier age from ~32 to ~26 years, frees defence budget from rising pension bills for capital modernization (jets, ships, drones).',
      'Concerns: Shorter 4-year tenure for technical trades, unit cohesion questions, and post-service transition for the 75% not retained.',
      'Support ecosystem: Seva Nidhi package (~₹11.7 lakh), 10% reservation in CAPFs/Coast Guard/DPSUs, and skill certificates.',
    ],
    indiaAngle:
      'Regular feedback-based refinements (such as reviewing retention percentage and structured corporate placement) will make the scheme stronger.',
    conclusion:
      'A calibrated, merit-driven Agnipath model can deliver both a sharper fighting force and disciplined nation-builders.',
  },
  {
    id: 'lec-indo-pacific',
    title: 'India\'s Strategic Role in the Indo-Pacific',
    tier: 'High',
    modes: ['cds', 'afcat', 'upsc', 'capf'],
    openingHook:
      'Over 60% of global maritime trade and 80% of India\'s crude oil transit the Indian Ocean — making maritime security existential for India.',
    corePoints: [
      'India\'s vision of SAGAR (Security and Growth for All in the Region) positions the Indian Navy as a First Responder and Preferred Security Partner.',
      'Counter-balancing String of Pearls through Andaman & Nicobar Command upgrades, Agalega/Mauritius outreach, and QUAD Malabar exercises.',
      'Anti-piracy and Red Sea escort ops showcased the Indian Navy\'s blue-water operational reach.',
    ],
    indiaAngle:
      'Building a 3-carrier navy, nuclear submarines (Arihant-class), and P-8I maritime patrol aircraft anchors India\'s Indo-Pacific leadership.',
    conclusion:
      'India\'s geography gives it natural centrality in the Indo-Pacific; naval modernization and regional trust convert geography into power.',
  },
  {
    id: 'lec-cyber-security',
    title: 'Cyber Security & Digital Infrastructure Resilience',
    tier: 'Medium',
    modes: ['cds', 'afcat', 'capf', 'upsc', 'placement'],
    openingHook:
      'For a digital superpower running UPI, Aadhaar, and power grids online, a single cyberattack can cause damage rivaling kinetic strikes.',
    corePoints: [
      'Critical Information Infrastructure (power grids, banking, telecom, defence networks) faces state-sponsored ransomware and espionage.',
      'India\'s institutional shield: CERT-In, NCIIPC, Defence Cyber Agency (DCyA), and the Digital Personal Data Protection Act.',
      'Need for indigenous hardware/semiconductors, zero-trust architectures, and cyber-hygiene among citizens.',
    ],
    indiaAngle:
      'India\'s massive engineering talent pool can turn cybersecurity into both a national shield and a global service export.',
    conclusion:
      'Cyber resilience requires proactive threat hunting, public-private collaboration, and secure-by-design software.',
  },
];

export interface EssayPromptItem {
  id: string;
  exam: 'CAPF Paper-II' | 'UPSC Mains GS';
  type: 'Essay' | 'Counter-Argument' | 'Report Writing' | 'GS Mains 250w';
  title: string;
  framework: string[];
}

export const WRITING_PROMPTS: EssayPromptItem[] = [
  {
    id: 'wr-1',
    exam: 'CAPF Paper-II',
    type: 'Essay',
    title: 'Border Management in India: Balancing Smart Technology with Human Intelligence',
    framework: [
      'Intro: 15,106 km land borders across diverse terrain (desert, mountains, riverine, open borders).',
      'Tech layer: CIBMS (Comprehensive Integrated Border Management System), laser fences, thermal imagers, anti-drone grids.',
      'Human layer: Vibrant Villages Programme, local community trust, inter-agency intel sharing (BSF/ITBP/SSB/IB).',
      'Way Forward: "One Border One Force" synergy + modern welfare for border guards.',
    ],
  },
  {
    id: 'wr-2',
    exam: 'CAPF Paper-II',
    type: 'Counter-Argument',
    title: 'Should Social Media Platforms Be Legally Liable for Disinformation Affecting National Security?',
    framework: [
      'Arguments FOR: Rapid viral riots, deepfakes, foreign psy-ops, accountability beyond passive safe-harbour.',
      'Arguments AGAINST: Risk of algorithmic over-censorship, chilling effect on free speech (Art 19(1)(a)), compliance burden on startups.',
      'Balanced Synthesis: Notice-and-takedown speed + transparent independent grievance appellate oversight.',
    ],
  },
  {
    id: 'wr-3',
    exam: 'UPSC Mains GS',
    type: 'GS Mains 250w',
    title: 'Evaluate India\'s Transition Toward Green Energy & Energy Security by 2030 (Panchamrit Targets).',
    framework: [
      'Targets: 500 GW non-fossil capacity by 2030, 50% energy from renewables, Net Zero by 2070.',
      'Drivers: Solar Parks, National Green Hydrogen Mission, PM Surya Ghar, Nuclear expansion.',
      'Bottlenecks: Grid storage/battery supply chains, DISCOM financial health, critical minerals dependence.',
      'Conclusion: Pair renewable scale-up with domestic battery manufacturing & just transition for coal belts.',
    ],
  },
  {
    id: 'wr-4',
    exam: 'CAPF Paper-II',
    type: 'Report Writing',
    title: 'Write a 200-word Report on Left-Wing Extremism (LWE) Decline and Development Strategy in Central India.',
    framework: [
      'Format: Neutral, factual, third-person journalistic report (Heading, Byline, Date/Place).',
      'Key Data: Sharp drop in LWE-affected districts via SAMADHAN doctrine (Smart leadership, Aggressive strategy, Infra + roads + mobile towers).',
      'Close: Security vacuum filled by Forward Operating Bases (CRPF/CoBRA) + Surrender-cum-Rehabilitation policy.',
    ],
  },
];
