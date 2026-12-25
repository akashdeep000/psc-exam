import enSource from './source.en.json'
import bnSource from './source.bn.json'
import type {
  Category,
  Fact,
  LocalText,
  QuizQuestion,
  Reel,
} from '../types'

interface RawFact {
  id: string
  cat: string
  group: string
  q: string
  a: string
  hook: string
}

interface RawQuiz {
  q: string
  opts: string[]
  ans: number
  exp: string
}

interface RawTimeline {
  yr: string
  t: string
  s: string
}

const rawEn = enSource.FACTS as RawFact[]
const rawBn = bnSource.FACTS as RawFact[]
const quizEn = enSource.QUIZ as RawQuiz[]
const quizBn = bnSource.QUIZ as RawQuiz[]
const timelineEn = enSource.TIMELINE as RawTimeline[]
const timelineBn = bnSource.TIMELINE as RawTimeline[]

const bnFactById = new Map(rawBn.map((fact) => [fact.id, fact]))

const GROUP_ICONS: Record<string, string> = {
  wb26: '🏛️',
  wbsym: '🐯',
  wbmap: '🗺️',
  wbcensus: '📊',
  india: '🪷',
  sports: '🏆',
  slams: '🎾',
  awards: '🏅',
  summits: '🌍',
  isro: '🚀',
  reforms: '🪔',
  revolts: '⚔️',
  dances: '💃',
  hqs: '🏢',
  rivers: '🌊',
  lakes: '🏞️',
  polity: '📜',
  firsts: '🥇',
  science: '🔬',
  sureshot: '⭐',
  timeline_ancient: '🕰️',
  timeline: '⏳',
}

function isCategory(value: string): value is Category {
  return value === 'ca' || value === 'wb' || value === 'hist' || value === 'static'
}

const baseFacts: Fact[] = rawEn.map((fact) => {
  const translated = bnFactById.get(fact.id)
  const cat: Category = isCategory(fact.cat) ? fact.cat : 'static'
  return {
    id: fact.id,
    cat,
    group: fact.group,
    q: { en: fact.q, bn: translated?.q ?? fact.q },
    a: { en: fact.a, bn: translated?.a ?? fact.a },
    hook: { en: fact.hook, bn: translated?.hook ?? fact.hook },
    icon: GROUP_ICONS[fact.group] ?? '📌',
    pyq:
      fact.q.includes('★') ||
      fact.hook.includes('PYQ') ||
      fact.q.includes('PYQ'),
  }
})

const EXTRA_FACTS: Fact[] = [
  // Ancient / medieval timeline anchors
  {
    id: 'anc_nalanda',
    cat: 'hist',
    group: 'timeline_ancient',
    q: {
      en: "Nalanda University — founder (Nov '24 PYQ)",
      bn: "নালন্দা বিশ্ববিদ্যালয় — প্রতিষ্ঠাতা (Nov '24 PYQ)",
    },
    a: { en: 'Kumaragupta I', bn: 'প্রথম কুমারগুপ্ত' },
    hook: { en: 'Ancient India · Nov ’24 PYQ', bn: 'প্রাচীন ভারত · Nov ’24 PYQ' },
    icon: '🏫',
    pyq: true,
  },
  {
    id: 'med_somnath',
    cat: 'hist',
    group: 'timeline_ancient',
    q: {
      en: "Somnath Temple attack (Oct '26 Misc PYQ)",
      bn: "সোমনাথ মন্দির আক্রমণ (Oct '26 Misc PYQ)",
    },
    a: { en: 'Mahmud of Ghazni · 1025 AD', bn: 'মামুদ গজনী · ১০২৫ AD' },
    hook: { en: 'Medieval India · Shiva temple', bn: 'মধ্যযুগ · শিব মন্দির' },
    icon: '🛕',
    pyq: true,
  },
  {
    id: 'med_tarain',
    cat: 'hist',
    group: 'timeline_ancient',
    q: { en: 'Battles of Tarain', bn: 'তরাইনের যুদ্ধ' },
    a: {
      en: '1191: Prithviraj Chauhan · 1192: Muhammad Ghori',
      bn: '১১৯১: পৃথ্বীরাজ চৌহান · ১১৯২: মুহাম্মদ ঘোরী',
    },
    hook: { en: 'Medieval sister question', bn: 'মধ্যযুগের sister প্রশ্ন' },
    icon: '🐘',
    pyq: false,
  },

  // ISRO timeline rail
  {
    id: 'isro_spadex',
    cat: 'ca',
    group: 'isro',
    q: { en: 'SpaDeX mission (Jan 2025)', bn: 'SpaDeX মিশন (জানুয়ারি ২০২৫)' },
    a: { en: 'Autonomous space docking', bn: 'স্বয়ংক্রিয় স্পেস ডকিং' },
    hook: {
      en: 'PSLV-C60 · India became the 4th nation to demonstrate it',
      bn: 'PSLV-C60 · ভারত ৪র্থ দেশ হিসেবে এটি দেখায়',
    },
    icon: '🛰️',
    pyq: true,
  },
  {
    id: 'isro_nvs',
    cat: 'ca',
    group: 'isro',
    q: { en: 'NVS-02 (Jan 2025)', bn: 'NVS-02 (জানুয়ারি ২০২৫)' },
    a: { en: 'NavIC satellite · GSLV-F15', bn: 'NavIC স্যাটেলাইট · GSLV-F15' },
    hook: { en: 'L1 + atomic clock', bn: 'L1 + পারমাণবিক ঘড়ি' },
    icon: '📡',
    pyq: false,
  },
  {
    id: 'isro_axiom',
    cat: 'ca',
    group: 'isro',
    q: { en: 'Axiom-4 (Mid 2025)', bn: 'Axiom-4 (মধ্য ২০২৫)' },
    a: {
      en: 'Group Captain Shubhanshu Shukla',
      bn: 'গ্রুপ ক্যাপ্টেন শুভাংশু শুক্লা',
    },
    hook: {
      en: 'Mission to the International Space Station (ISS)',
      bn: 'আন্তর্জাতিক মহাকাশ স্টেশনে (ISS) মিশন',
    },
    icon: '👨‍🚀',
    pyq: false,
  },
  {
    id: 'isro_nisar',
    cat: 'ca',
    group: 'isro',
    q: { en: 'NISAR Radar (Jul 2025)', bn: 'NISAR রাডার (জুলাই ২০২৫)' },
    a: { en: 'NASA–ISRO · GSLV-F16', bn: 'NASA–ISRO · GSLV-F16' },
    hook: { en: 'NASA–ISRO joint mission', bn: 'NASA–ISRO যৌথ মিশন' },
    icon: '📶',
    pyq: false,
  },

  // West Bengal map
  {
    id: 'wb_map_parks_count',
    cat: 'wb',
    group: 'wbmap',
    q: {
      en: 'West Bengal protected areas (count)',
      bn: 'পশ্চিমবঙ্গের সুরক্ষিত এলাকা (সংখ্যা)',
    },
    a: {
      en: '6 National Parks · 2 Tiger Reserves · 1 Biosphere Reserve · 2 Ramsar Sites',
      bn: '৬টি জাতীয় উদ্যান · ২টি টাইগার রিজার্ভ · ১টি বায়োস্ফিয়ার রিজার্ভ · ২টি রামসার সাইট',
    },
    hook: {
      en: 'Sundarbans = all-in-one · Neora Valley = Kalimpong',
      bn: 'সুন্দরবন = সব একসঙ্গে · নেওড়া ভ্যালি = কালিম্পং',
    },
    icon: '🌳',
    pyq: false,
  },
  {
    id: 'wb_map_northparks',
    cat: 'wb',
    group: 'wbmap',
    q: {
      en: 'North Bengal national parks',
      bn: 'উত্তরবঙ্গের জাতীয় উদ্যান',
    },
    a: {
      en: 'Singalila (Darjeeling) · Neora Valley (Kalimpong) · Gorumara (Jalpaiguri) · Jaldapara & Buxa (Alipurduar)',
      bn: 'সিঙ্গালিলা (দার্জিলিং) · নেওড়া ভ্যালি (কালিম্পং) · গরুমারা (জলপাইগুড়ি) · জলদাপাড়া ও বক্সা (আলিপুরদুয়ার)',
    },
    hook: {
      en: 'Singalila: Sandakphu 3,636 m · Jaldapara: rhino · West Bengal has 23 districts',
      bn: 'সিঙ্গালিলা: সন্দকফু ৩,৬৩৬ মি · জলদাপাড়া: গন্ডার · পশ্চিমবঙ্গে মোট ২৩টি জেলা',
    },
    icon: '🦏',
    pyq: false,
  },
  {
    id: 'wb_map_sundarban',
    cat: 'wb',
    group: 'wbmap',
    q: {
      en: 'Sundarbans (South 24 Parganas)',
      bn: 'সুন্দরবন (দক্ষিণ ২৪ পরগনা)',
    },
    a: {
      en: 'National Park + Tiger Reserve + Biosphere Reserve + Ramsar Site',
      bn: 'জাতীয় উদ্যান + টাইগার রিজার্ভ + বায়োস্ফিয়ার রিজার্ভ + রামসার সাইট',
    },
    hook: {
      en: 'South 24 Parganas · the “all-in-one” delta',
      bn: 'দক্ষিণ ২৪ পরগনা · সব একসঙ্গে',
    },
    icon: '🐅',
    pyq: false,
  },
  {
    id: 'wb_map_ekw',
    cat: 'wb',
    group: 'wbmap',
    q: { en: 'East Kolkata Wetlands', bn: 'পূর্ব কলকাতা জলাভূমি' },
    a: {
      en: 'Ramsar Site #1 · Kolkata / North 24 Parganas',
      bn: 'রামসার সাইট #১ · কলকাতা / উত্তর ২৪ পরগনা',
    },
    hook: {
      en: 'Paired with Sundarbans = Ramsar Site #2',
      bn: 'জুড়ি: সুন্দরবন = রামসার সাইট #২',
    },
    icon: '🪷',
    pyq: false,
  },
  {
    id: 'wb_map_neora',
    cat: 'wb',
    group: 'wbmap',
    q: { en: 'Neora Valley National Park', bn: 'নেওড়া ভ্যালি জাতীয় উদ্যান' },
    a: { en: 'Kalimpong district', bn: 'কালিম্পং জেলা' },
    hook: {
      en: 'Split trap! Kalimpong separated from Darjeeling in 2017.',
      bn: 'ফাঁদ! ২০১৭ সালে কালিম্পং দার্জিলিং থেকে আলাদা হয়।',
    },
    icon: '🌲',
    pyq: true,
  },

  // Census 2011
  {
    id: 'wb_cen_lit',
    cat: 'wb',
    group: 'wbcensus',
    q: {
      en: 'Census 2011 · Literacy rate (WB)',
      bn: 'জনগণনা ২০১১ · সাক্ষরতার হার (পশ্চিমবঙ্গ)',
    },
    a: {
      en: '76.26% · High: Purba Medinipur 87.02% · Low: Uttar Dinajpur 59.07%',
      bn: '৭৬.২৬% · সর্বোচ্চ: পূর্ব মেদিনীপুর ৮৭.০২% · সর্বনিম্ন: উত্তর দিনাজপুর ৫৯.০৭%',
    },
    hook: {
      en: 'High = Purba Medinipur · Low = Uttar Dinajpur',
      bn: 'সর্বোচ্চ = পূর্ব মেদিনীপুর · সর্বনিম্ন = উত্তর দিনাজপুর',
    },
    icon: '📖',
    pyq: false,
  },
  {
    id: 'wb_cen_sex',
    cat: 'wb',
    group: 'wbcensus',
    q: {
      en: 'Census 2011 · Sex ratio (per 1,000 men)',
      bn: 'জনগণনা ২০১১ · লিঙ্গ অনুপাত (প্রতি ১০০০ পুরুষে)',
    },
    a: {
      en: 'WB 950 · High: Darjeeling 970 · Low: Kolkata 908',
      bn: 'পশ্চিমবঙ্গ ৯৫০ · সর্বোচ্চ: দার্জিলিং ৯৭০ · সর্বনিম্ন: কলকাতা ৯০৮',
    },
    hook: {
      en: 'Darjeeling high · Kolkata low',
      bn: 'দার্জিলিং বেশি · কলকাতা কম',
    },
    icon: '⚖️',
    pyq: false,
  },
  {
    id: 'wb_cen_den',
    cat: 'wb',
    group: 'wbcensus',
    q: {
      en: 'Census 2011 · Population density (/km²)',
      bn: 'জনগণনা ২০১১ · জনঘনত্ব (/কিমি²)',
    },
    a: {
      en: 'WB 1,028 · High: Kolkata 24,252 · Low: Purulia 468',
      bn: 'পশ্চিমবঙ্গ ১,০২৮ · সর্বোচ্চ: কলকাতা ২৪,২৫২ · সর্বনিম্ন: পুরুলিয়া ৪৬৮',
    },
    hook: {
      en: 'Kolkata densest · Purulia sparsest',
      bn: 'কলকাতা ঘন · পুরুলিয়া পাতলা',
    },
    icon: '🏙️',
    pyq: false,
  },
  {
    id: 'wb_cen_pop',
    cat: 'wb',
    group: 'wbcensus',
    q: {
      en: 'Census 2011 · Total population (WB)',
      bn: 'জনগণনা ২০১১ · মোট জনসংখ্যা (পশ্চিমবঙ্গ)',
    },
    a: {
      en: '~9.13 crore · 23 districts · 5 divisions',
      bn: '~৯.১৩ কোটি · ২৩ জেলা · ৫ বিভাগ',
    },
    hook: {
      en: 'Highest: North 24 Parganas (~1.0 crore) · Lowest: Dakshin Dinajpur (~16.8 lakh)',
      bn: 'সর্বোচ্চ: উত্তর ২৪ পরগনা (~১.০ কোটি) · সর্বনিম্ন: দক্ষিণ দিনাজপুর (~১৬.৮ লাখ)',
    },
    icon: '👥',
    pyq: false,
  },
]

const TIMELINE_FACTS: Fact[] = timelineEn.map((item, index) => {
  const bn = timelineBn[index]
  return {
    id: `tl_${item.yr}`,
    cat: 'hist',
    group: 'timeline',
    q: { en: `${item.yr} · Which event?`, bn: `${toBnDigits(item.yr)} · কোন ঘটনা?` },
    a: { en: item.t, bn: bn?.t ?? item.t },
    hook: { en: item.s, bn: bn?.s ?? item.s },
    icon: '🕰️',
    pyq: item.s.includes('PYQ'),
  }
})

function toBnDigits(value: string): string {
  const digits = '০১২৩৪৫৬৭৮৯'
  return value.replace(/\d/g, (digit) => digits[Number(digit)])
}

export const FACTS: Fact[] = [...baseFacts, ...EXTRA_FACTS, ...TIMELINE_FACTS]
export const FACT_BY_ID: Record<string, Fact> = Object.fromEntries(
  FACTS.map((fact) => [fact.id, fact]),
)

export const CATEGORY_LABELS: Record<Category, LocalText> = {
  ca: { en: 'Current Affairs', bn: 'কারেন্ট অ্যাফেয়ার্স' },
  wb: { en: 'West Bengal', bn: 'পশ্চিমবঙ্গ' },
  hist: { en: 'History', bn: 'ইতিহাস' },
  static: { en: 'Static GK', bn: 'সাধারণ জ্ঞান' },
}

export const REELS: Reel[] = [
  {
    id: 'reel-wb26',
    title: {
      en: 'West Bengal 2026: New Team, New Schemes',
      bn: 'পশ্চিমবঙ্গ ২০২৬: নতুন দল, নতুন প্রকল্প',
    },
    kicker: { en: 'WB 2026', bn: 'পশ্চিমবঙ্গ ২০২৬' },
    mnemonic: {
      en: 'Governor → CM → Speaker → Chief Justice: the top four first, then the two schemes.',
      bn: 'রাজ্যপাল → মুখ্যমন্ত্রী → স্পিকার → প্রধান বিচারপতি: আগে শীর্ষ চারটি, তারপর দুটি প্রকল্প।',
    },
    icon: '🏛️',
    accent: '#ffb02e',
    factIds: ['wb26_gov', 'wb26_cm', 'wb26_spk', 'wb26_cj', 'wb26_ann', 'wb26_ayush'],
  },
  {
    id: 'reel-wbsym',
    title: { en: "West Bengal's 5 State Symbols", bn: 'পশ্চিমবঙ্গের ৫ রাজ্য প্রতীক' },
    kicker: { en: 'State symbols', bn: 'রাজ্য প্রতীক' },
    mnemonic: {
      en: 'Baghrol, Kingfisher, Chatim, Shiuli, Ilish — animal, bird, tree, flower, fish.',
      bn: 'বাঘরোল, মাছরাঙা, ছাতিম, শিউলি, ইলিশ — পশু, পাখি, গাছ, ফুল, মাছ।',
    },
    icon: '🐯',
    accent: '#38d9c4',
    factIds: ['wbs_an', 'wbs_bd', 'wbs_tr', 'wbs_fl', 'wbs_fs'],
  },
  {
    id: 'reel-wbmap',
    title: { en: 'West Bengal on the Map', bn: 'মানচিত্রে পশ্চিমবঙ্গ' },
    kicker: { en: 'Map + Ramsar', bn: 'মানচিত্র + রামসার' },
    mnemonic: {
      en: 'North = Singalila, Neora, Gorumara, Jaldapara, Buxa · Middle = East Kolkata Wetlands · South = Sundarbans.',
      bn: 'উত্তর = সিঙ্গালিলা, নেওড়া, গরুমারা, জলদাপাড়া, বক্সা · মাঝখানে = পূর্ব কলকাতা জলাভূমি · দক্ষিণ = সুন্দরবন।',
    },
    icon: '🗺️',
    accent: '#a3e635',
    factIds: [
      'wb_map_parks_count',
      'wb_map_northparks',
      'wb_map_neora',
      'wb_map_ekw',
      'wb_map_sundarban',
    ],
  },
  {
    id: 'reel-census',
    title: { en: 'Census 2011: The Extremes', bn: 'জনগণনা ২০১১: চরম সীমা' },
    kicker: { en: 'Census 2011', bn: 'জনগণনা ২০১১' },
    mnemonic: {
      en: 'Literacy: Purba high, Uttar low · Sex: Darjeeling high, Kolkata low · Density: Kolkata high, Purulia low.',
      bn: 'সাক্ষরতা: পূর্ব বেশি, উত্তর কম · লিঙ্গ অনুপাত: দার্জিলিং বেশি, কলকাতা কম · ঘনত্ব: কলকাতা বেশি, পুরুলিয়া কম।',
    },
    icon: '📊',
    accent: '#60a5fa',
    factIds: ['wb_cen_lit', 'wb_cen_sex', 'wb_cen_den', 'wb_cen_pop'],
  },
  {
    id: 'reel-india',
    title: { en: "India's Top 5 Constitutional Seats", bn: 'ভারতের শীর্ষ ৫ সাংবিধানিক পদ' },
    kicker: { en: 'India 2026', bn: 'ভারত ২০২৬' },
    mnemonic: {
      en: 'VP → CJI → RBI → CEC → ISRO: Radhakrishnan, Surya Kant, Malhotra, Gyanesh Kumar, Narayanan.',
      bn: 'উপরাষ্ট্রপতি → প্রধান বিচারপতি → RBI → মুখ্য নির্বাচন কমিশনার → ISRO: রাধাকৃষ্ণণ, সূর্যকান্ত, মালহোত্রা, জ্ঞানেশ কুমার, নারায়ণন।',
    },
    icon: '🪷',
    accent: '#ffb02e',
    factIds: ['in_vp', 'in_cji', 'in_rbi', 'in_cec', 'in_isro'],
  },
  {
    id: 'reel-sports',
    title: { en: 'Sports Champions 2025–26', bn: 'ক্রীড়া চ্যাম্পিয়ন ২০২৫–২৬' },
    kicker: { en: 'Sports', bn: 'ক্রীড়া' },
    mnemonic: {
      en: "India hat-trick: T20 2026 + Champions Trophy 2025 + Women's ODI 2025.",
      bn: 'ভারতের হ্যাটট্রিক: T20 ২০২৬ + চ্যাম্পিয়ন্স ট্রফি ২০২৫ + মহিলা ODI ২০২৫।',
    },
    icon: '🏆',
    accent: '#facc15',
    factIds: ['sp_fifa', 'sp_t20', 'sp_ct', 'sp_wodi', 'sp_ag', 'sp_ipl'],
  },
  {
    id: 'reel-slams',
    title: { en: 'Grand Slams 2026', bn: 'গ্র্যান্ড স্ল্যাম ২০২৬' },
    kicker: { en: 'Tennis 2026', bn: 'টেনিস ২০২৬' },
    mnemonic: {
      en: 'Australian Open & US Open = hard · French Open = clay · Wimbledon = grass.',
      bn: 'অস্ট্রেলিয়ান ওপেন ও ইউএস ওপেন = হার্ড · ফ্রেঞ্চ ওপেন = ক্লে · উইম্বলডন = গ্রাস।',
    },
    icon: '🎾',
    accent: '#a3e635',
    factIds: ['sl_ao', 'sl_fo', 'sl_wm', 'sl_us'],
  },
  {
    id: 'reel-nobel',
    title: { en: 'Nobel Prizes 2026', bn: 'নোবেল পুরস্কার ২০২৬' },
    kicker: { en: 'Nobel 2026', bn: 'নোবেল ২০২৬' },
    mnemonic: {
      en: 'Medicine = optogenetics · Physics = Halzen · Chemistry = Kagan & Soai · Literature = Carson · Peace = Pillay · Economics = Hall & Woodford.',
      bn: 'চিকিৎসা = অপটোজেনেটিক্স · পদার্থ = হালজেন · রসায়ন = কাগান ও সোই · সাহিত্য = কারসন · শান্তি = পিল্লাই · অর্থনীতি = হল ও উডফোর্ড।',
    },
    icon: '🏅',
    accent: '#facc15',
    factIds: ['aw_nmed', 'aw_nphy', 'aw_nchm', 'aw_nlit', 'aw_npce', 'aw_necn'],
  },
  {
    id: 'reel-culture',
    title: { en: 'Culture & Awards 2026', bn: 'সংস্কৃতি ও পুরস্কার ২০২৬' },
    kicker: { en: 'Books, films, awards', bn: 'বই, সিনেমা, পুরস্কার' },
    mnemonic: {
      en: 'Booker = M. John Harrison · Phalke = Anant Nag · Oscar = One Battle After Another · Jnanpith = Shukla & Vairamuthu.',
      bn: 'বুকার = এম. জন হ্যারিসন · ফালকে = অনন্ত নাগ · অস্কার = ওয়ান ব্যাটল আফটার অ্যানাদার · জ্ঞানপীঠ = শুক্ল ও বৈরামুথু।',
    },
    icon: '🎬',
    accent: '#ff6b8b',
    factIds: ['aw_bk', 'aw_dsp', 'aw_osc', 'aw_jn'],
  },
  {
    id: 'reel-honours',
    title: { en: 'Honours & Big Numbers', bn: 'সম্মান ও বড় সংখ্যা' },
    kicker: { en: 'Padma, Bharat Ratna, Khel Ratna', bn: 'পদ্ম, ভারতরত্ন, খেলরত্ন' },
    mnemonic: {
      en: 'Padma Vibhushan = 5 · Bharat Ratna = none · Khel Ratna = last four (2024) · UNESCO 45 / Ramsar 103.',
      bn: 'পদ্মবিভূষণ = ৫ · ভারতরত্ন = কেউ নন · খেলরত্ন = শেষ চারজন (২০২৪) · ইউনেস্কো ৪৫ / রামসার ১০৩।',
    },
    icon: '🏵️',
    accent: '#ffb02e',
    factIds: ['aw_pv', 'aw_br', 'aw_kr', 'aw_un'],
  },
  {
    id: 'reel-summits',
    title: { en: 'Summits & ISRO Milestones', bn: 'শীর্ষ সম্মেলন ও ISRO মাইলফলক' },
    kicker: { en: 'World + Space', bn: 'বিশ্ব + মহাকাশ' },
    mnemonic: {
      en: 'G20 = Miami · BRICS = New Delhi · COP31 = Antalya · SpaDeX → NVS-02 → Axiom-4 → NISAR.',
      bn: 'G20 = মায়ামি · BRICS = নয়াদিল্লি · COP31 = আন্তালিয়া · SpaDeX → NVS-02 → Axiom-4 → NISAR।',
    },
    icon: '🌍',
    accent: '#60a5fa',
    factIds: ['sm_g20', 'sm_br', 'sm_cop', 'isro_spadex', 'isro_nvs', 'isro_axiom', 'isro_nisar'],
  },
  {
    id: 'reel-reforms-1',
    title: { en: "Reforms I: Bengal's Awakening", bn: 'সংস্কার I: বাংলার জাগরণ' },
    kicker: { en: 'Social reform', bn: 'সমাজ সংস্কার' },
    mnemonic: {
      en: 'Atmiya → Brahmo → Tattvabodhini → Young Bengal.',
      bn: 'আত্মীয় সভা → ব্রাহ্ম সমাজ → তত্ত্ববোধিনী সভা → ইয়ং বেঙ্গল।',
    },
    icon: '🪔',
    accent: '#fb7185',
    factIds: ['rf_atm', 'rf_brm', 'rf_ttv', 'rf_yb'],
  },
  {
    id: 'reel-reforms-2',
    title: { en: 'Reforms II: Wider India', bn: 'সংস্কার II: গোটা ভারত' },
    kicker: { en: 'Social reform', bn: 'সমাজ সংস্কার' },
    mnemonic: {
      en: 'Prarthana (Ranade) → Satyashodhak (Phule) → Arya (Dayanand) → Ramakrishna Mission (Vivekananda).',
      bn: 'প্রার্থনা সমাজ (রানে) → সত্যশোধক (ফুলে) → আর্য সমাজ (দয়ানন্দ) → রামকৃষ্ণ মিশন (বিবেকানন্দ)।',
    },
    icon: '📿',
    accent: '#a78bfa',
    factIds: ['rf_prt', 'rf_sat', 'rf_ary', 'rf_rkm'],
  },
  {
    id: 'reel-revolts',
    title: { en: 'Revolts & Revolutionaries', bn: 'বিদ্রোহ ও বিপ্লবী' },
    kicker: { en: 'History', bn: 'ইতিহাস' },
    mnemonic: {
      en: 'Indigo → Nil Darpan → Santhal → Munda → Anandamath → Anushilan/Jugantar.',
      bn: 'নীল বিদ্রোহ → নীলদর্পণ → সাঁওতাল → মুন্ডা → আনন্দমঠ → অনুশীলন/যুগান্তর।',
    },
    icon: '⚔️',
    accent: '#fb7185',
    factIds: ['rv_ind', 'rv_nil', 'rv_san', 'rv_mun', 'rv_sny', 'rv_an'],
  },
  {
    id: 'reel-dances-1',
    title: { en: 'Classical Dances I: South', bn: 'শাস্ত্রীয় নৃত্য I: দক্ষিণ' },
    kicker: { en: 'Dances', bn: 'নৃত্য' },
    mnemonic: {
      en: 'Bharatanatyam (TN) · Kathakali & Mohiniyattam (Kerala) · Kuchipudi (AP).',
      bn: 'ভরতনাট্যম (তামিলনাড়ু) · কথাকলি ও মোহিনীয়াট্টম (কেরালা) · কুচিপুড়ি (অন্ধ্রপ্রদেশ)।',
    },
    icon: '💃',
    accent: '#ff6b8b',
    factIds: ['dn_bn', 'dn_kl', 'dn_mo', 'dn_ku'],
  },
  {
    id: 'reel-dances-2',
    title: { en: 'Classical Dances II: East & North', bn: 'শাস্ত্রীয় নৃত্য II: পূর্ব ও উত্তর' },
    kicker: { en: 'Dances', bn: 'নৃত্য' },
    mnemonic: {
      en: 'Odissi (Odisha) · Manipuri (Manipur) · Kathak (UP/North) · Sattriya (Assam).',
      bn: 'ওড়িশি (ওড়িশা) · মণিপুরি (মণিপুর) · কথক (উত্তরপ্রদেশ/উত্তর ভারত) · সত্রীয়া (আসাম)।',
    },
    icon: '🕺',
    accent: '#a78bfa',
    factIds: ['dn_od', 'dn_mn', 'dn_kt', 'dn_st'],
  },
  {
    id: 'reel-hq-1',
    title: { en: 'HQ Memory Palace I: Europe', bn: 'সদর দপ্তর I: ইউরোপ' },
    kicker: { en: 'Headquarters', bn: 'সদর দপ্তর' },
    mnemonic: {
      en: 'Geneva = global offices · Paris = UNESCO/OECD · Vienna = IAEA/OPEC/UNIDO · The Hague = ICJ.',
      bn: 'জেনেভা = বিশ্ব সংস্থা · প্যারিস = ইউনেস্কো/OECD · ভিয়েনা = IAEA/OPEC/UNIDO · হেগ = ICJ।',
    },
    icon: '🏢',
    accent: '#38d9c4',
    factIds: ['hq_gva', 'hq_par', 'hq_vie', 'hq_hag'],
  },
  {
    id: 'reel-hq-2',
    title: { en: 'HQ Memory Palace II: World', bn: 'সদর দপ্তর II: বিশ্ব' },
    kicker: { en: 'Headquarters', bn: 'সদর দপ্তর' },
    mnemonic: {
      en: 'Food = Rome [FAO/WFP] · Money = DC [World Bank/IMF] · Kids = New York [UNICEF/UNDP] · Court = The Hague [ICJ].',
      bn: 'খাবার = রোম [FAO/WFP] · টাকা = ওয়াশিংটন ডিসি [World Bank/IMF] · শিশু = নিউ ইয়র্ক [UNICEF/UNDP] · আদালত = হেগ [ICJ]।',
    },
    icon: '🌐',
    accent: '#60a5fa',
    factIds: ['hq_rom', 'hq_ny', 'hq_dc', 'hq_reg'],
  },
  {
    id: 'reel-rivers-1',
    title: { en: 'Rivers I: Himalaya & West', bn: 'নদী I: হিমালয় ও পশ্চিম' },
    kicker: { en: 'Rivers', bn: 'নদী' },
    mnemonic: {
      en: 'Ganga & Brahmaputra from the Himalaya · Narmada flows west · Damodar = Sorrow of Bengal · Teesta = Sikkim.',
      bn: 'গঙ্গা ও ব্রহ্মপুত্র হিমালয় থেকে · নর্মদা পশ্চিমে · দামোদর = বাংলার দুঃখ · তিস্তা = সিকিম।',
    },
    icon: '🌊',
    accent: '#60a5fa',
    factIds: ['ri_ga', 'ri_br', 'ri_nr', 'ri_dm'],
  },
  {
    id: 'reel-rivers-2',
    title: { en: 'Rivers II: Peninsular India', bn: 'নদী II: উপদ্বীপীয় ভারত' },
    kicker: { en: 'Rivers', bn: 'নদী' },
    mnemonic: {
      en: 'Godavari = Dakshin Ganga · Krishna & Kaveri start in the Western Ghats · Mahanadi = Chhattisgarh.',
      bn: 'গোদাবরী = দক্ষিণ গঙ্গা · কৃষ্ণা ও কাবেরী পশ্চিমঘাট থেকে · মহানদী = ছত্তিশগড়।',
    },
    icon: '🚣',
    accent: '#38d9c4',
    factIds: ['ri_go', 'ri_kr', 'ri_kv', 'ri_mh'],
  },
  {
    id: 'reel-lakes-1',
    title: { en: 'Lakes & Parks I', bn: 'হ্রদ ও উদ্যান I' },
    kicker: { en: 'Lakes + NPs', bn: 'হ্রদ + উদ্যান' },
    mnemonic: {
      en: 'Lonar = crater (MH) · Chilika = brackish lagoon (Odisha) · Wular = freshwater (J&K) · Loktak = floating NP (Manipur).',
      bn: 'লোনার = ক্রেটার (মহারাষ্ট্র) · চিলিকা = নোনা লেগুন (ওড়িশা) · উলার = মিষ্টি জল (জম্মু-কাশ্মীর) · লোকটাক = ভাসমান উদ্যান (মণিপুর)।',
    },
    icon: '🏞️',
    accent: '#60a5fa',
    factIds: ['lk_lon', 'lk_chi', 'lk_wul', 'lk_lok'],
  },
  {
    id: 'reel-lakes-2',
    title: { en: 'Lakes & Parks II', bn: 'হ্রদ ও উদ্যান II' },
    kicker: { en: 'Lakes + NPs', bn: 'হ্রদ + উদ্যান' },
    mnemonic: {
      en: 'Pulicat = AP/TN · Sambhar = salt (Rajasthan) · Parkachik = Ladakh · Rajaji = Uttarakhand.',
      bn: 'পুলিকট = অন্ধ্রপ্রদেশ/তামিলনাড়ু · সাম্ভার = লবণ (রাজস্থান) · পার্কাচিক = লাদাখ · রাজাজি = উত্তরাখণ্ড।',
    },
    icon: '🗺️',
    accent: '#a3e635',
    factIds: ['lk_pul', 'lk_sam', 'lk_pk', 'lk_rj'],
  },
  {
    id: 'reel-polity-1',
    title: { en: 'Polity I: Parts & Articles', bn: 'রাষ্ট্রবিজ্ঞান I: অংশ ও ধারা' },
    kicker: { en: 'Polity', bn: 'রাষ্ট্রবিজ্ঞান' },
    mnemonic: {
      en: 'Rights = Part III (12–35) · DPSP = Part IV (36–51) · Duties = Part IVA (51A) · Education = Art 21A.',
      bn: 'অধিকার = অংশ III (১২–৩৫) · DPSP = অংশ IV (৩৬–৫১) · কর্তব্য = অংশ IVA (৫১A) · শিক্ষা = ধারা ২১A।',
    },
    icon: '📜',
    accent: '#ffb02e',
    factIds: ['pl_fr', 'pl_dp', 'pl_fd', 'pl_86'],
  },
  {
    id: 'reel-polity-2',
    title: { en: 'Polity II: Amendments & Numbers', bn: 'রাষ্ট্রবিজ্ঞান II: সংশোধনী ও সংখ্যা' },
    kicker: { en: 'Polity', bn: 'রাষ্ট্রবিজ্ঞান' },
    mnemonic: {
      en: '42 = Mini-Constitution · 44 = Property to 300A · 73/74 = Panchayat/Municipality · 86 = Education.',
      bn: '৪২ = মিনি-সংবিধান · ৪৪ = সম্পত্তি ৩০০A · ৭৩/৭৪ = পঞ্চায়েত/পৌরসভা · ৮৬ = শিক্ষা।',
    },
    icon: '🧮',
    accent: '#38d9c4',
    factIds: ['pl_42', 'pl_44', 'pl_73', 'pl_num'],
  },
  {
    id: 'reel-firsts',
    title: { en: 'Firsts in Free India', bn: 'স্বাধীন ভারতের প্রথম' },
    kicker: { en: 'Firsts', bn: 'প্রথম' },
    mnemonic: {
      en: 'Law = Ambedkar · PM/President = Nehru/Rajendra Prasad · Home = Patel · Education = Azad · Defence = Baldev Singh · GG = Rajagopalachari.',
      bn: 'আইন = আম্বেদকর · প্রধানমন্ত্রী/রাষ্ট্রপতি = নেহেরু/রাজেন্দ্র প্রসাদ · স্বরাষ্ট্র = প্যাটেল · শিক্ষা = আজাদ · প্রতিরক্ষা = বলদেব সিং · গভর্নর-জেনারেল = রাজাগোপালাচারী।',
    },
    icon: '🥇',
    accent: '#facc15',
    factIds: ['fi_law', 'fi_pm', 'fi_hm', 'fi_ed', 'fi_df', 'fi_gg'],
  },
  {
    id: 'reel-science',
    title: { en: 'Science Traps', bn: 'বিজ্ঞানের ফাঁদ' },
    kicker: { en: 'General Science', bn: 'সাধারণ বিজ্ঞান' },
    mnemonic: {
      en: 'A = night blindness · B1 = beri-beri · C = scurvy · D = rickets · K = clotting · Baking = NaHCO₃ · Brass = Cu+Zn · Bronze = Cu+Sn.',
      bn: 'A = রাতকানা · B1 = বেরিবেরি · C = স্কার্ভি · D = রিকেটস · K = রক্ত জমাট · বেকিং সোডা = NaHCO₃ · পিতল = Cu+Zn · ব্রোঞ্জ = Cu+Sn।',
    },
    icon: '🔬',
    accent: '#a78bfa',
    factIds: ['sc_vit', 'sc_chm', 'sc_aly', 'sc_si'],
  },
  {
    id: 'reel-sureshot-1',
    title: { en: 'Sure-Shot I: Books & Days', bn: 'নিশ্চিত নম্বর I: বই ও দিবস' },
    kicker: { en: 'Sure-shot', bn: 'নিশ্চিত নম্বর' },
    mnemonic: {
      en: 'Arthashastra = Kautilya · Indika = Megasthenes · Rajatarangini = Kalhana · 5 June = Environment · 26 Nov = Constitution.',
      bn: 'অর্থশাস্ত্র = কৌটিল্য · ইন্ডিকা = মেগাস্থিনিস · রাজতরঙ্গিণী = কলহণ · ৫ জুন = পরিবেশ · ২৬ নভেম্বর = সংবিধান।',
    },
    icon: '📚',
    accent: '#ffb02e',
    factIds: ['ss_bk1', 'ss_bk2', 'ss_day1', 'ss_day2'],
  },
  {
    id: 'reel-sureshot-2',
    title: { en: 'Sure-Shot II: Lines, Trophies & Nicknames', bn: 'নিশ্চিত নম্বর II: সীমারেখা, ট্রফি ও ডাকনাম' },
    kicker: { en: 'Sure-shot', bn: 'নিশ্চিত নম্বর' },
    mnemonic: {
      en: 'Radcliffe = IN–PK/BD · McMahon = IN–CN · Durand = PK–AF · Manchester = Ahmedabad · Silicon Valley = Bengaluru · Pink = Jaipur.',
      bn: 'র‍্যাডক্লিফ = ভারত–পাকিস্তান/বাংলাদেশ · ম্যাকমোহন = ভারত–চীন · ডুরান্ড = পাকিস্তান–আফগানিস্তান · ম্যানচেস্টার = আহমেদাবাদ · সিলিকন ভ্যালি = বেঙ্গালুরু · গোলাপি শহর = জয়পুর।',
    },
    icon: '🏆',
    accent: '#ff6b8b',
    factIds: ['ss_brd', 'ss_trp', 'ss_nck1', 'ss_nck2'],
  },
  {
    id: 'reel-timeline-1',
    title: { en: 'Timeline I: Ancient → Plassey', bn: 'টাইমলাইন I: প্রাচীন → পলাশী' },
    kicker: { en: 'History timeline', bn: 'ইতিহাসের টাইমলাইন' },
    mnemonic: {
      en: 'Nalanda = Kumaragupta I · Somnath = Ghazni 1025 · Tarain = 1191 Prithviraj / 1192 Ghori · Plassey = 1757.',
      bn: 'নালন্দা = প্রথম কুমারগুপ্ত · সোমনাথ = গজনী ১০২৫ · তরাইন = ১১৯১ পৃথ্বীরাজ / ১১৯২ ঘোরী · পলাশী = ১৭৫৭।',
    },
    icon: '🕰️',
    accent: '#fb7185',
    factIds: ['anc_nalanda', 'med_somnath', 'med_tarain', 'tl_1757'],
  },
  {
    id: 'reel-timeline-2',
    title: { en: 'Timeline II: Buxar → Jallianwala', bn: 'টাইমলাইন II: বক্সার → জালিয়ানওয়ালাবাগ' },
    kicker: { en: 'History timeline', bn: 'ইতিহাসের টাইমলাইন' },
    mnemonic: {
      en: 'Buxar 1764 → 1857 → 1885 INC → 1905 Bengal Partition → 1919 Jallianwala Bagh.',
      bn: 'বক্সার ১৭৬৪ → ১৮৫৭ → ১৮৮৫ কংগ্রেস → ১৯০৫ বঙ্গভঙ্গ → ১৯১৯ জালিয়ানওয়ালাবাগ।',
    },
    icon: '⏳',
    accent: '#ffb02e',
    factIds: ['tl_1764', 'tl_1857', 'tl_1885', 'tl_1905', 'tl_1919'],
  },
  {
    id: 'reel-timeline-3',
    title: { en: 'Timeline III: Gandhi → Independence', bn: 'টাইমলাইন III: গান্ধী → স্বাধীনতা' },
    kicker: { en: 'History timeline', bn: 'ইতিহাসের টাইমলাইন' },
    mnemonic: {
      en: '1920 Non-Cooperation → 1930 Dandi → 1942 Quit India → 1947 Independence → 1948 Gandhi shot.',
      bn: '১৯২০ অসহযোগ → ১৯৩০ ডান্ডি → ১৯৪২ ভারত ছাড়ো → ১৯৪৭ স্বাধীনতা → ১৯৪৮ গান্ধীজির হত্যা।',
    },
    icon: '🇮🇳',
    accent: '#38d9c4',
    factIds: ['tl_1920', 'tl_1930', 'tl_1942', 'tl_1947', 'tl_1948'],
  },
]

export const REEL_BY_ID: Record<string, Reel> = Object.fromEntries(
  REELS.map((reel) => [reel.id, reel]),
)

const quizFactIds = [
  'wb26_gov',
  'sp_fifa',
  'sp_t20',
  'sm_br',
  'aw_nlit',
  'wb_map_neora',
  'wb_cen_lit',
  'wbs_an',
  'sp_ag',
  'in_cji',
  'rf_prt',
  'rv_nil',
  'fi_ed',
  'hq_rom',
  'dn_mo',
  'pl_fd',
  'lk_lon',
  'sc_chm',
  'isro_spadex',
  'aw_dsp',
]

const baseQuiz: QuizQuestion[] = quizEn.map((item, index) => {
  const bn = quizBn[index]
  return {
    id: `pyq-${String(index + 1).padStart(2, '0')}`,
    factIds: [quizFactIds[index]],
    q: { en: item.q, bn: bn?.q ?? item.q },
    opts: item.opts.map((opt, optIndex) => ({
      en: opt,
      bn: bn?.opts?.[optIndex] ?? opt,
    })),
    ans: item.ans,
    exp: { en: item.exp, bn: bn?.exp ?? item.exp },
  }
})

const extraQuiz: QuizQuestion[] = [
  {
    id: 'extra-slams',
    factIds: ['sl_fo'],
    q: {
      en: "Who won the 2026 French Open (men's and women's singles)?",
      bn: '২০২৬ ফ্রেঞ্চ ওপেন (পুরুষ ও মহিলা একক) কারা জিতেছেন?',
    },
    opts: [
      { en: 'Alcaraz · Rybakina', bn: 'আলকারাজ · রিবাকিনা' },
      { en: 'Zverev · Mirra Andreeva', bn: 'জভেরেভ · মিররা আন্দ্রেয়েভা' },
      { en: 'Sinner · Linda Nosková', bn: 'সিনার · লিন্ডা নোস্কোভা' },
      { en: 'Zverev · Rybakina', bn: 'জভেরেভ · রিবাকিনা' },
    ],
    ans: 1,
    exp: {
      en: 'Zverev and Mirra Andreeva won the 2026 French Open on clay at Roland Garros.',
      bn: 'জভেরেভ ও মিররা আন্দ্রেয়েভা ক্লে-তে রোলাঁ গারোতে ২০২৬ ফ্রেঞ্চ ওপেন জিতেছেন।',
    },
  },
  {
    id: 'extra-pv',
    factIds: ['aw_pv'],
    q: {
      en: 'How many Padma Vibhushan awards were announced for 2026?',
      bn: '২০২৬ সালে কতজনকে পদ্মবিভূষণ ঘোষণা করা হয়েছে?',
    },
    opts: [
      { en: '3', bn: '৩' },
      { en: '4', bn: '৪' },
      { en: '5', bn: '৫' },
      { en: '6', bn: '৬' },
    ],
    ans: 2,
    exp: {
      en: 'Five: Dharmendra*, K. T. Thomas, V. S. Achuthanandan*, N. Rajam and P. Narayanan. *Posthumous.',
      bn: 'পাঁচজন: ধর্মেন্দ্র*, কে. টি. থমাস, ভি. এস. অচ্যুতানন্দন*, এন. রাজম ও পি. নারায়ণন। *মরণোত্তর।',
    },
  },
  {
    id: 'extra-brahmo',
    factIds: ['rf_brm'],
    q: {
      en: 'Who founded the Brahmo Samaj in 1828?',
      bn: '১৮২৮ সালে ব্রাহ্ম সমাজ কে প্রতিষ্ঠা করেন?',
    },
    opts: [
      { en: 'Debendranath Tagore', bn: 'দেবেন্দ্রনাথ ঠাকুর' },
      { en: 'Raja Ram Mohan Roy', bn: 'রাজা রামমোহন রায়' },
      { en: 'Swami Dayanand Saraswati', bn: 'স্বামী দয়ানন্দ সরস্বতী' },
      { en: 'Jyotirao Phule', bn: 'জ্যোতিরাও ফুলে' },
    ],
    ans: 1,
    exp: {
      en: 'Raja Ram Mohan Roy founded the Brahmo Samaj in Calcutta. Debendranath Tagore later revived the movement with Tattvabodhini Sabha.',
      bn: 'রাজা রামমোহন রায় কলকাতায় ব্রাহ্ম সমাজ প্রতিষ্ঠা করেন। পরে দেবেন্দ্রনাথ ঠাকুর তত্ত্ববোধিনী সভার মাধ্যমে আন্দোলনকে এগিয়ে নেন।',
    },
  },
  {
    id: 'extra-sattriya',
    factIds: ['dn_st'],
    q: {
      en: 'Sattriya, recognised in 2000, is the classical dance of which state?',
      bn: '২০০০ সালে স্বীকৃত সত্রীয়া কোন রাজ্যের শাস্ত্রীয় নৃত্য?',
    },
    opts: [
      { en: 'Odisha', bn: 'ওড়িশা' },
      { en: 'Manipur', bn: 'মণিপুর' },
      { en: 'Assam', bn: 'আসাম' },
      { en: 'Uttar Pradesh', bn: 'উত্তরপ্রদেশ' },
    ],
    ans: 2,
    exp: {
      en: 'Sattriya is from Assam and is associated with Sankardev.',
      bn: 'সত্রীয়া আসামের নৃত্য, যা শঙ্করদেবের সঙ্গে যুক্ত।',
    },
  },
  {
    id: 'extra-brahmaputra',
    factIds: ['ri_br'],
    q: {
      en: 'The Brahmaputra originates at which glacier?',
      bn: 'ব্রহ্মপুত্র কোন হিমবাহ থেকে উৎপন্ন হয়?',
    },
    opts: [
      { en: 'Gangotri (Gaumukh)', bn: 'গঙ্গোত্রী (গোমুখ)' },
      { en: 'Angsi Glacier (Tibet)', bn: 'আংসি হিমবাহ (তিব্বত)' },
      { en: 'Amarkantak (MP)', bn: 'অমরকণ্টক (মধ্যপ্রদেশ)' },
      { en: 'Talakaveri (Karnataka)', bn: 'তালাকাবেরী (কর্ণাটক)' },
    ],
    ans: 1,
    exp: {
      en: 'The Brahmaputra starts at Angsi Glacier in Tibet, where it is called Yarlung Tsangpo.',
      bn: 'ব্রহ্মপুত্র তিব্বতের আংসি হিমবাহ থেকে শুরু হয়; সেখানে এর নাম ইয়ারলুং সাংপো।',
    },
  },
  {
    id: 'extra-godavari',
    factIds: ['ri_go'],
    q: {
      en: "Which river is called 'Dakshin Ganga' and is the longest peninsular river?",
      bn: "কোন নদীকে 'দক্ষিণ গঙ্গা' বলা হয় এবং এটি দীর্ঘতম উপদ্বীপীয় নদী?",
    },
    opts: [
      { en: 'Krishna', bn: 'কৃষ্ণা' },
      { en: 'Kaveri', bn: 'কাবেরী' },
      { en: 'Godavari', bn: 'গোদাবরী' },
      { en: 'Mahanadi', bn: 'মহানদী' },
    ],
    ans: 2,
    exp: {
      en: 'The Godavari originates at Trimbakeshwar in Maharashtra and is called Dakshin Ganga.',
      bn: 'গোদাবরী মহারাষ্ট্রের ত্র্যম্বকেশ্বর থেকে উৎপন্ন হয় এবং একে দক্ষিণ গঙ্গা বলা হয়।',
    },
  },
  {
    id: 'extra-wular',
    factIds: ['lk_wul'],
    q: {
      en: 'Wular Lake, the largest freshwater lake in India, is in which region?',
      bn: 'ভারতের বৃহত্তম মিষ্টি জলের হ্রদ উলার কোন অঞ্চলে অবস্থিত?',
    },
    opts: [
      { en: 'Odisha', bn: 'ওড়িশা' },
      { en: 'Manipur', bn: 'মণিপুর' },
      { en: 'Rajasthan', bn: 'রাজস্থান' },
      { en: 'Jammu & Kashmir', bn: 'জম্মু ও কাশ্মীর' },
    ],
    ans: 3,
    exp: {
      en: 'Wular Lake is in Jammu & Kashmir. Chilika in Odisha is the largest brackish lagoon.',
      bn: 'উলার হ্রদ জম্মু ও কাশ্মীরে। ওড়িশার চিলিকা বৃহত্তম নোনা জলের লেগুন।',
    },
  },
  {
    id: 'extra-42',
    factIds: ['pl_42'],
    q: {
      en: "Which amendment is called the 'Mini-Constitution'?",
      bn: "কোন সংশোধনীকে 'মিনি-সংবিধান' বলা হয়?",
    },
    opts: [
      { en: '42nd Amendment (1976)', bn: '৪২তম সংশোধনী (১৯৭৬)' },
      { en: '44th Amendment (1978)', bn: '৪৪তম সংশোধনী (১৯৭৮)' },
      { en: '73rd Amendment (1992)', bn: '৭৩তম সংশোধনী (১৯৯২)' },
      { en: '86th Amendment (2002)', bn: '৮৬তম সংশোধনী (২০০২)' },
    ],
    ans: 0,
    exp: {
      en: 'The 42nd Amendment (1976) is called the Mini-Constitution. It added Socialist, Secular and Integrity to the Preamble.',
      bn: '৪২তম সংশোধনী (১৯৭৬)-কে মিনি-সংবিধান বলা হয়। এটি প্রস্তাবনায় Socialist, Secular ও Integrity যোগ করে।',
    },
  },
  {
    id: 'extra-envday',
    factIds: ['ss_day1'],
    q: {
      en: 'World Environment Day is observed on which date?',
      bn: 'বিশ্ব পরিবেশ দিবস কোন তারিখে পালিত হয়?',
    },
    opts: [
      { en: '22 April', bn: '২২ এপ্রিল' },
      { en: '5 June', bn: '৫ জুন' },
      { en: '21 June', bn: '২১ জুন' },
      { en: '22 March', bn: '২২ মার্চ' },
    ],
    ans: 1,
    exp: {
      en: '5 June is World Environment Day (a PYQ). 22 April = Earth Day; 21 June = Yoga Day; 22 March = Water Day.',
      bn: '৫ জুন বিশ্ব পরিবেশ দিবস (PYQ)। ২২ এপ্রিল = পৃথিবী দিবস; ২১ জুন = যোগ দিবস; ২২ মার্চ = জল দিবস।',
    },
  },
  {
    id: 'extra-manchester',
    factIds: ['ss_nck1'],
    q: {
      en: "'Manchester of India' is which city?",
      bn: "'ভারতের ম্যানচেস্টার' কোন শহর?",
    },
    opts: [
      { en: 'Bengaluru', bn: 'বেঙ্গালুরু' },
      { en: 'Jamshedpur', bn: 'জামশেদপুর' },
      { en: 'Ahmedabad', bn: 'আহমেদাবাদ' },
      { en: 'Kolkata', bn: 'কলকাতা' },
    ],
    ans: 2,
    exp: {
      en: 'Ahmedabad = Manchester of India; Bengaluru = Silicon Valley of India; Jamshedpur = Pittsburgh of India.',
      bn: 'আহমেদাবাদ = ভারতের ম্যানচেস্টার; বেঙ্গালুরু = ভারতের সিলিকন ভ্যালি; জামশেদপুর = ভারতের পিটসবার্গ।',
    },
  },
  {
    id: 'extra-plassey',
    factIds: ['tl_1757'],
    q: {
      en: 'The Battle of Plassey was fought in which year?',
      bn: 'পলাশীর যুদ্ধ কোন সালে হয়েছিল?',
    },
    opts: [
      { en: '1757', bn: '১৭৫৭' },
      { en: '1764', bn: '১৭৬৪' },
      { en: '1857', bn: '১৮৫৭' },
      { en: '1885', bn: '১৮৮৫' },
    ],
    ans: 0,
    exp: {
      en: '1757: Battle of Plassey (2019 PYQ). 1764: Battle of Buxar.',
      bn: '১৭৫৭: পলাশীর যুদ্ধ (২০১৯ PYQ)। ১৭৬৪: বক্সারের যুদ্ধ।',
    },
  },
  {
    id: 'extra-partition',
    factIds: ['tl_1905'],
    q: {
      en: 'In which year did the Partition of Bengal take place?',
      bn: 'বঙ্গভঙ্গ কোন সালে হয়েছিল?',
    },
    opts: [
      { en: '1885', bn: '১৮৮৫' },
      { en: '1905', bn: '১৯০৫' },
      { en: '1919', bn: '১৯১৯' },
      { en: '1930', bn: '১৯৩০' },
    ],
    ans: 1,
    exp: {
      en: '1905: Partition of Bengal under Curzon, leading to the Swadeshi Movement.',
      bn: '১৯০৫: কার্জনের আমলে বঙ্গভঙ্গ, যার ফলে স্বদেশী আন্দোলন শুরু হয়।',
    },
  },
  {
    id: 'extra-quitindia',
    factIds: ['tl_1942'],
    q: {
      en: 'The Quit India Movement was launched in which year?',
      bn: 'ভারত ছাড়ো আন্দোলন কোন সালে শুরু হয়েছিল?',
    },
    opts: [
      { en: '1920', bn: '১৯২০' },
      { en: '1930', bn: '১৯৩০' },
      { en: '1942', bn: '১৯৪২' },
      { en: '1947', bn: '১৯৪৭' },
    ],
    ans: 2,
    exp: {
      en: "1942: Quit India Movement, with the slogan 'Do or Die'.",
      bn: "১৯৪২: ভারত ছাড়ো আন্দোলন, স্লোগান 'করেঙ্গে ইয়া মরেঙ্গে'।",
    },
  },
]

/** The 20 exam-style questions used by the "20-Q Rapid Mock". */
export const MOCK_QUIZ: QuizQuestion[] = baseQuiz
/** All questions: the 20-Q mock plus reel-specific additions. */
export const QUIZ: QuizQuestion[] = [...baseQuiz, ...extraQuiz]
export const QUIZ_BY_ID: Record<string, QuizQuestion> = Object.fromEntries(
  QUIZ.map((question) => [question.id, question]),
)

export const EXAM_META = {
  exam: { en: 'WBPSC Clerkship · GK', bn: 'WBPSC ক্লার্কশিপ · GK' },
  totalReels: REELS.length,
  totalFacts: FACTS.length,
}
