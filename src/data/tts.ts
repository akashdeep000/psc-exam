import type { Lang } from '../types'

/**
 * The separate TTS script.
 *
 * What you read on screen (facts, options, hooks) never changes. These
 * overrides are what the neural voice actually says for clips where the
 * display text is hard to read aloud: chemical formulas, initial-heavy
 * answers, abbreviations, ₹ amounts and dates.
 *
 * Any clip not listed here goes through `naturalizeForSpeech()` in
 * `src/lib/speechText.ts`, which expands common abbreviations, dates and
 * symbols automatically. Add an entry here whenever a specific line still
 * sounds awkward.
 */
export const TTS_OVERRIDES: Record<
  string,
  Partial<Record<Lang, string>>
> = {
  'facts/wb26_ann.a': {
    en: 'Three thousand rupees per month as direct benefit transfer. Women from 25 to 60 years. It replaced Lakshmir Bhandar.',
    bn: 'প্রতি মাসে তিন হাজার টাকা, সরাসরি ব্যাংকে। ২৫ থেকে ৬০ বছরের মহিলারা। লক্ষ্মীর ভাণ্ডারের জায়গায় এটি এসেছে।',
  },
  'facts/wb26_cj.a': {
    en: 'Justice R. V. Ghuge. Ravindra Vithalrao Ghuge, sworn in in September 2026.',
    bn: 'বিচারপতি আর. ভি. ঘুগে। রবীন্দ্র বিত্থলরাও ঘুগে, সেপ্টেম্বর ২০২৬-এ শপথ নেন।',
  },
  'facts/wb26_ayush.a': {
    en: 'Ayushman Bharat plus Swasthya Sathi. The state integrated into P M JAY.',
    bn: 'আয়ুষ্মান ভারত ও স্বাস্থ্য সাথী। রাজ্য পি এম জয়-এর সঙ্গে যুক্ত হয়েছে।',
  },
  'facts/in_vp.a': {
    en: 'C. P. Radhakrishnan. Fifteenth Vice President, September 2025. Ex-officio Chairman of the Rajya Sabha.',
    bn: 'সি. পি. রাধাকৃষ্ণণ। ১৫তম উপরাষ্ট্রপতি, সেপ্টেম্বর ২০২৫। রাজ্যসভার পদাধিকারবলে সভাপতি।',
  },
  'facts/in_rbi.a': {
    en: 'Sanjay Malhotra. The Reserve Bank of India was founded on 1 April 1935 and nationalised on 1 January 1949. Headquarters: Mumbai.',
    bn: 'সঞ্জয় মালহোত্রা। ভারতীয় রিজার্ভ ব্যাংক ১ এপ্রিল ১৯৩৫-এ স্থাপিত হয় এবং ১ জানুয়ারি ১৯৪৯-এ জাতীয়করণ হয়। সদর দপ্তর: মুম্বই।',
  },
  'facts/in_isro.a': {
    en: 'Doctor V. Narayanan. He is also Secretary, Department of Space.',
    bn: 'ডক্টর ভি. নারায়ণন। তিনি মহাকাশ বিভাগের সচিবও।',
  },
  'facts/sp_fifa.a': {
    en: 'Spain beat Argentina, one nil, in extra time. Hosts: U S A, Canada and Mexico. First 48-team World Cup.',
    bn: 'স্পেন অতিরিক্ত সময়ে আর্জেন্টিনাকে এক শূন্য গোলে হারায়। আয়োজক: যুক্তরাষ্ট্র, কানাডা ও মেক্সিকো। প্রথম ৪৮ দলের বিশ্বকাপ।',
  },
  'facts/sp_ag.a': {
    en: 'China first. India fourth with 85 medals. Venue: Aichi-Nagoya, Japan. India: 21 gold, 27 silver, 37 bronze.',
    bn: 'চিন প্রথম। ভারত চতুর্থ, ৮৫টি পদক। স্থান: আইচি-নাগোয়া, জাপান। ভারত: ২১টি সোনা, ২৭টি রুপা, ৩৭টি ব্রোঞ্জ।',
  },
  'facts/aw_pv.a': {
    en: 'Dharmendra, K. T. Thomas, V. S. Achuthanandan, N. Rajam and P. Narayanan. Dharmendra and Achuthanandan received the award posthumously. Announced on Republic Day 2026.',
    bn: 'ধর্মেন্দ্র, কে. টি. থমাস, ভি. এস. অচ্যুতানন্দন, এন. রাজম ও পি. নারায়ণন। ধর্মেন্দ্র ও অচ্যুতানন্দনকে মরণোত্তর। প্রজাতন্ত্র দিবস ২০২৬-এ ঘোষণা।',
  },
  'facts/aw_bk.a': {
    en: 'M. John Harrison for The End of Everything, and Yáng Shuāng-zǐ for Taiwan Travelogue.',
    bn: 'এম. জন হ্যারিসন, দ্য এন্ড অফ এভরিওথিং। ইয়াং শুয়াং-ৎসি, তাইওয়ান ট্রাভেলগ।',
  },
  'facts/aw_jn.q': {
    en: 'Jnanpith Award, 59th and 60th.',
    bn: 'জ্ঞানপীঠ পুরস্কার, ৫৯তম ও ৬০তম।',
  },
  'facts/aw_un.a': {
    en: '45 UNESCO sites and 103 Ramsar sites. Latest UNESCO site: Sarnath, Uttar Pradesh, July 2026. West Bengal’s Sundarbans is the largest Ramsar site.',
    bn: '৪৫টি ইউনেস্কো স্থান ও ১০৩টি রামসার সাইট। সর্বশেষ ইউনেস্কো স্থান: সারনাথ, উত্তরপ্রদেশ, জুলাই ২০২৬। পশ্চিমবঙ্গের সুন্দরবন বৃহত্তম রামসার সাইট।',
  },
  'facts/wb_cen_den.q': {
    en: 'Census 2011. Population density per square kilometre.',
    bn: 'জনগণনা ২০১১। জনঘনত্ব, প্রতি বর্গকিলোমিটারে।',
  },
  'facts/hq_gva.a': {
    en: 'Geneva, Switzerland. W H O, I L O, W T O, W M O and I T U. Health, labour, trade, weather and telecom.',
    bn: 'জেনেভা, সুইজারল্যান্ড। ডব্লিউ এইচ ও, আই এল ও, ডব্লিউ টি ও, ডব্লিউ এম ও ও আই টি ইউ। স্বাস্থ্য, শ্রম, বাণিজ্য, আবহাওয়া ও টেলিযোগাযোগ।',
  },
  'facts/hq_par.a': {
    en: 'Paris, France. UNESCO and O E C D. Education and culture, and economy.',
    bn: 'প্যারিস, ফ্রান্স। ইউনেস্কো ও ও ই সি ডি। শিক্ষা ও সংস্কৃতি, এবং অর্থনীতি।',
  },
  'facts/hq_vie.a': {
    en: 'Vienna, Austria. I A E A, O P E C and U N I D O. Atomic energy, oil and industry.',
    bn: 'ভিয়েনা, অস্ট্রিয়া। আই এ ই এ, ও পি ই সি ও ইউ এন আই ডি ও। পরমাণু শক্তি, তেল ও শিল্প।',
  },
  'facts/hq_rom.a': {
    en: 'Rome, Italy. F A O and W F P. Memory hook: Food equals Rome. Pizza and pasta!',
    bn: 'রোম, ইতালি। এফ এ ও ও ডব্লিউ এফ পি। মনে রাখুন: খাবার মানেই রোম, পিৎজা আর পাস্তা!',
  },
  'facts/hq_ny.a': {
    en: 'New York, United States. U N, UNICEF and U N D P. Headquarters, children and development.',
    bn: 'নিউ ইয়র্ক, যুক্তরাষ্ট্র। ইউ এন, ইউনিসেফ ও ইউ এন ডি পি। সদর দপ্তর, শিশু ও উন্নয়ন।',
  },
  'facts/hq_dc.a': {
    en: 'Washington D C, United States. World Bank and I M F. Memory hook: Money equals D C.',
    bn: 'ওয়াশিংটন ডি সি, যুক্তরাষ্ট্র। বিশ্বব্যাংক ও আই এম এফ। মনে রাখুন: টাকা মানেই ডি সি।',
  },
  'facts/hq_hag.a': {
    en: 'The Hague, Netherlands. I C J, the International Court of Justice. It is the only main U N organ outside New York.',
    bn: 'হেগ, নেদারল্যান্ডস। আই সি জে, আন্তর্জাতিক আদালত। নিউ ইয়র্কের বাইরে একমাত্র প্রধান জাতিসংঘ অঙ্গ।',
  },
  'facts/hq_reg.a': {
    en: 'SAARC: Kathmandu. ASEAN: Jakarta. U N E P: Nairobi. I U C N and W W F: Gland. Four super-common exam lines.',
    bn: 'সার্ক: কাঠমান্ডু। আসিয়ান: জাকার্তা। ইউ এন ই পি: নাইরোবি। আই ইউ সি এন ও ডব্লিউ ডব্লিউ এফ: গ্ল্যান্ড। বারবার আসা চারটি লাইন।',
  },
  'facts/pl_fd.a': {
    en: 'Part four A, Article 51A. There are eleven Fundamental Duties. November 2024 previous year question. The 42nd Amendment added ten duties. The 86th Amendment added the eleventh duty.',
    bn: 'অংশ চার এ, ধারা ৫১ এ। মোট এগারোটি মৌলিক কর্তব্য। নভেম্বর ২০২৪ সালের আগের বছরের প্রশ্ন। ৪২তম সংশোধনী দশটি কর্তব্য যোগ করে। ৮৬তম সংশোধনী এগারোতম কর্তব্য যোগ করে।',
  },
  'facts/fi_gg.a': {
    en: 'C. Rajagopalachari. He was the first Indian Governor-General. Overall, the first Governor-General of free India was Mountbatten.',
    bn: 'সি. রাজাগোপালাচারী। তিনি প্রথম ভারতীয় গভর্নর জেনারেল। স্বাধীন ভারতের প্রথম গভর্নর জেনারেল ছিলেন মাউন্টব্যাটেন।',
  },
  'facts/pl_44.a': {
    en: 'Right to Property moved to Article 300A. Now it is a legal right, not a Fundamental Right.',
    bn: 'সম্পত্তির অধিকার ধারা ৩০০এ-তে সরানো হয়। এখন এটি আইনি অধিকার, মৌলিক অধিকার নয়।',
  },
  'facts/pl_num.q': {
    en: 'Numismatics and capital questions.',
    bn: 'মুদ্রা ও রাজধানী সংক্রান্ত প্রশ্ন।',
  },
  'facts/rv_ind.a': {
    en: 'Against the foreign indigo planters. October 2026 Miscellaneous previous year question. Leaders: Digambar Biswas and Bishnu Biswas.',
    bn: 'বিদেশি নীলকরদের বিরুদ্ধে। অক্টোবর ২০২৬ মিসলেনিয়াস আগের বছরের প্রশ্ন। নেতৃত্বে: দিগম্বর বিশ্বাস ও বিষ্ণু বিশ্বাস।',
  },
  'facts/sc_vit.a': {
    en: 'Vitamin A: night blindness. Vitamin B1: beri-beri. Vitamin C: scurvy. Vitamin D: rickets. Vitamin K: blood clotting. Vitamin E: fertility and muscle weakness.',
    bn: 'ভিটামিন এ: রাতকানা। ভিটামিন বি ওয়ান: বেরিবেরি। ভিটামিন সি: স্কার্ভি। ভিটামিন ডি: রিকেটস। ভিটামিন কে: রক্ত জমাট বাঁধা। ভিটামিন ই: প্রজনন ক্ষমতা ও পেশির দুর্বলতা।',
  },
  'facts/sc_chm.a': {
    en: 'Baking soda: sodium bicarbonate. Washing soda: sodium carbonate decahydrate. Bleaching powder: calcium oxychloride. Plaster of Paris: calcium sulphate hemihydrate. Ant sting: formic acid.',
    bn: 'বেকিং সোডা: সোডিয়াম বাইকার্বোনেট। ওয়াশিং সোডা: সোডিয়াম কার্বনেট ডেকাহাইড্রেট। ব্লিচিং পাউডার: ক্যালসিয়াম অক্সিক্লোরাইড। প্লাস্টার অফ প্যারিস: ক্যালসিয়াম সালফেট হেমিহাইড্রেট। পিঁপড়ের কামড়: ফর্মিক অ্যাসিড।',
  },
  'facts/sc_aly.a': {
    en: 'Brass: copper and zinc. Bronze: copper and tin. Solder: lead and tin. Steel: iron, chromium, nickel and carbon.',
    bn: 'পিতল: তামা ও দস্তা। ব্রোঞ্জ: তামা ও টিন। সোল্ডার: সীসা ও টিন। ইস্পাত: লোহা, ক্রোমিয়াম, নিকেল ও কার্বন।',
  },
  'facts/sc_si.a': {
    en: 'Force: newton. Energy: joule. Power: watt. Pressure: pascal. Frequency: hertz. Resistance: ohm. Also: laughing gas is nitrous oxide. Dry ice is solid carbon dioxide.',
    bn: 'বল: নিউটন। শক্তি: জুল। ক্ষমতা: ওয়াট। চাপ: প্যাসকেল। কম্পাঙ্ক: হার্জ। রোধ: ওহম। এছাড়া: লাফিং গ্যাস হলো নাইট্রাস অক্সাইড। ড্রাই আইস হলো কঠিন কার্বন ডাই অক্সাইড।',
  },
  'facts/ss_brd.a': {
    en: 'Radcliffe: India and Pakistan, and India and Bangladesh. McMahon: India and China. Durand: Pakistan and Afghanistan. 38th Parallel: Korea. 49th Parallel: U S A and Canada. 17th Parallel: Vietnam.',
    bn: 'র‍্যাডক্লিফ: ভারত ও পাকিস্তান, এবং ভারত ও বাংলাদেশ। ম্যাকমোহন: ভারত ও চীন। ডুরান্ড: পাকিস্তান ও আফগানিস্তান। ৩৮তম সমান্তরাল: কোরিয়া। ৪৯তম সমান্তরাল: যুক্তরাষ্ট্র ও কানাডা। ১৭তম সমান্তরাল: ভিয়েতনাম।',
  },
  'quiz/pyq-18.q': {
    en: 'What is the chemical formula of baking soda? Option A: sodium carbonate decahydrate. Option B: sodium bicarbonate. Option C: calcium oxychloride. Option D: calcium sulphate hemihydrate.',
    bn: 'বেকিং সোডার রাসায়নিক সংকেত কী? অপশন A: সোডিয়াম কার্বনেট ডেকাহাইড্রেট। অপশন B: সোডিয়াম বাইকার্বোনেট। অপশন C: ক্যালসিয়াম অক্সিক্লোরাইড। অপশন D: ক্যালসিয়াম সালফেট হেমিহাইড্রেট।',
  },
  'quiz/pyq-18.e': {
    en: 'Baking soda is sodium bicarbonate. Washing soda is sodium carbonate decahydrate.',
    bn: 'বেকিং সোডা হলো সোডিয়াম বাইকার্বোনেট। ওয়াশিং সোডা হলো সোডিয়াম কার্বনেট ডেকাহাইড্রেট।',
  },
}
