import type { Lang } from '../types'

/**
 * Small bilingual copy dictionary for the interface chrome.
 * GK content itself lives in data/gk.ts and always has both languages.
 */
export const UI = {
  appName: { en: 'Reel Recall', bn: 'রিল রিকল' },
  appTagline: { en: 'WBPSC Clerkship · GK', bn: 'WBPSC ক্লার্কশিপ · GK' },

  navReels: { en: 'Reels', bn: 'রিল' },
  navQuiz: { en: 'Quiz', bn: 'কুইজ' },
  navLibrary: { en: 'Library', bn: 'লাইব্রেরি' },
  navSprint: { en: 'Sprint', bn: 'স্প্রিন্ট' },

  language: { en: 'Language', bn: 'ভাষা' },
  english: { en: 'English', bn: 'English' },
  bengali: { en: 'বাংলা', bn: 'বাংলা' },

  playWithAudio: { en: 'Play with audio', bn: 'অডিওসহ চালান' },
  captionsOnly: { en: 'Captions only', bn: 'শুধু লেখা দেখুন' },
  firstTapHint: {
    en: 'First tap unlocks browser speech. Use ↑ ↓, Space or swipe after starting.',
    bn: 'প্রথম ট্যাপেই ব্রাউজারের ভয়েস চালু হবে। শুরু করার পর ↑ ↓, Space বা swipe ব্যবহার করুন।',
  },
  noBnVoice: {
    en: 'No Bengali voice is installed on this device. Audio will read the English version; Bengali captions stay visible.',
    bn: 'এই ডিভাইসে বাংলা ভয়েস নেই। অডিওতে ইংরেজি সংস্করণ পড়া হবে; বাংলা লেখা দেখা যাবে।',
  },
  noSpeechSupport: {
    en: 'Browser speech is not available here. Reels will run as timed captions.',
    bn: 'এই ব্রাউজারে ভয়েস চালু নেই। রিল নির্দিষ্ট সময়ে লেখাসহ চলবে।',
  },
  speechReady: { en: 'Browser voice ready', bn: 'ব্রাউজার ভয়েস প্রস্তুত' },

  think: { en: 'Think…', bn: 'ভাবুন…' },
  revealAnswer: { en: 'Reveal answer', bn: 'উত্তর দেখুন' },
  answer: { en: 'Answer', bn: 'উত্তর' },
  mnemonic: { en: 'Mnemonic hook', bn: 'মনে রাখার সূত্র' },
  factOf: { en: 'Fact', bn: 'তথ্য' },
  of: { en: 'of', bn: '/' },

  play: { en: 'Play', bn: 'চালান' },
  pause: { en: 'Pause', bn: 'বিরতি' },
  previous: { en: 'Previous', bn: 'আগের' },
  next: { en: 'Next', bn: 'পরের' },
  speed: { en: 'Speed', bn: 'গতি' },
  autoAdvance: { en: 'Auto-advance', bn: 'অটো-অ্যাডভান্স' },
  on: { en: 'ON', bn: 'চালু' },
  off: { en: 'OFF', bn: 'বন্ধ' },
  mute: { en: 'Mute audio', bn: 'অডিও বন্ধ' },
  unmute: { en: 'Turn audio on', bn: 'অডিও চালু' },
  playlist: { en: 'Reel list', bn: 'রিলের তালিকা' },
  close: { en: 'Close', bn: 'বন্ধ করুন' },
  swipeHint: { en: '↑↓ · Space · swipe', bn: '↑↓ · Space · সোয়াইপ' },

  quickQuiz: { en: 'Quick quiz', bn: 'দ্রুত কুইজ' },
  quickCheck: { en: 'Quick check', bn: 'দ্রুত যাচাই' },
  quickRecall: { en: 'Quick recall', bn: 'দ্রুত মনে করুন' },
  missLoop: { en: 'Miss-Loop', bn: 'মিস-লুপ' },
  missLoopReturn: { en: 'Miss-Loop return', bn: 'মিস-লুপ ফিরে এসেছে' },
  missedReturns: {
    en: 'Missed — this comes back 2 reels later.',
    bn: 'ভুল হয়েছে — এটি ২ রিল পরে আবার আসবে।',
  },
  recallHint: {
    en: 'Say the answer out loud, then check.',
    bn: 'উত্তরটি জোরে বলুন, তারপর মিলিয়ে নিন।',
  },
  showAnswer: { en: 'Show answer', bn: 'উত্তর দেখান' },
  gotIt: { en: 'Got it', bn: 'ঠিক হয়েছে' },
  missedIt: { en: 'Missed it', bn: 'ভুল হয়েছে' },
  correct: { en: 'Correct!', bn: 'সঠিক!' },
  notQuite: { en: 'Not quite', bn: 'একটু ভুল' },
  continue: { en: 'Continue', bn: 'চালিয়ে যান' },
  finishReel: { en: 'Finish reel', bn: 'রিল শেষ করুন' },
  nextReel: { en: 'Next reel', bn: 'পরের রিল' },
  replayReel: { en: 'Replay reel', bn: 'আবার চালান' },
  reelComplete: { en: 'Reel complete!', bn: 'রিল সম্পন্ন!' },
  autoNext: { en: 'Next reel starts automatically', bn: 'পরের রিল নিজে থেকেই শুরু হবে' },
  correctCount: { en: 'Correct', bn: 'সঠিক' },
  toReview: { en: 'To review', bn: 'আবার দেখতে হবে' },
  missLoopQueued: {
    en: 'Miss-Loop queue: missed items return 2 reels later.',
    bn: 'মিস-লুপ সারি: ভুলগুলো ২ রিল পরে ফিরে আসবে।',
  },
  facts: { en: 'facts', bn: 'তথ্য' },
  checks: { en: 'checks', bn: 'যাচাই' },
  completed: { en: 'Completed', bn: 'সম্পন্ন' },
  done: { en: 'Done', bn: 'সম্পন্ন' },

  quizTitle: { en: 'Quiz Lab', bn: 'কুইজ ল্যাব' },
  mockTab: { en: '20-Q Rapid Mock', bn: '২০ প্রশ্নের র‍্যাপিড মক' },
  weakTab: { en: 'Weak Drill', bn: 'দুর্বল প্রশ্নের ড্রিল' },
  mockIntro: {
    en: '20 exam-style questions · +1 for correct · −0.25 for wrong',
    bn: '২০টি পরীক্ষার ধাঁচের প্রশ্ন · সঠিকে +১ · ভুলে −০.২৫',
  },
  startMock: { en: 'Start 20-Q mock', bn: '২০ প্রশ্নের মক শুরু করুন' },
  restartMock: { en: 'Restart mock', bn: 'আবার শুরু করুন' },
  question: { en: 'Question', bn: 'প্রশ্ন' },
  score: { en: 'Score', bn: 'স্কোর' },
  best: { en: 'Best', bn: 'সেরা' },
  correctAnswers: { en: 'Correct', bn: 'সঠিক' },
  wrongAnswers: { en: 'Wrong', bn: 'ভুল' },
  mockDone: { en: 'Mock complete', bn: 'মক সম্পন্ন' },
  weakEmptyTitle: { en: 'No weak facts yet', bn: 'এখনও দুর্বল কিছু নেই' },
  weakEmptyBody: {
    en: 'Finish a reel or a quiz first. Anything you miss will collect here for a quick recall drill.',
    bn: 'আগে একটি রিল বা কুইজ শেষ করুন। যা ভুলবেন তা এখানে জমা হবে এবং দ্রুত আবার অনুশীলন করা যাবে।',
  },
  startWeak: { en: 'Start weak drill', bn: 'দুর্বল প্রশ্নের ড্রিল শুরু করুন' },
  weakDone: { en: 'Weak drill complete', bn: 'দুর্বল প্রশ্নের ড্রিল সম্পন্ন' },
  nextQuestion: { en: 'Next question', bn: 'পরের প্রশ্ন' },
  reviewMistakes: { en: 'Review these', bn: 'এগুলো আবার দেখুন' },
  noMistakes: { en: 'No mistakes. Excellent!', bn: 'কোনো ভুল নেই। দারুণ!' },
  practiceRemaining: { en: 'Practice remaining weak facts', bn: 'বাকি দুর্বল তথ্যগুলো অনুশীলন করুন' },
  startAgain: { en: 'Start again', bn: 'আবার শুরু করুন' },
  weakSummary: { en: 'Weak drill summary', bn: 'দুর্বল প্রশ্নের ড্রিলের ফল' },
  addedToWeak: {
    en: 'Added to Weak Drill for another pass.',
    bn: 'আরও একবারের জন্য Weak Drill-এ যোগ করা হলো।',
  },

  libraryTitle: { en: 'Fact Library', bn: 'তথ্যের ভান্ডার' },
  searchPlaceholder: {
    en: 'Search facts, answers, hooks…',
    bn: 'তথ্য, উত্তর বা সূত্র খুঁজুন…',
  },
  filterAll: { en: 'All', bn: 'সব' },
  filterWeak: { en: 'Weak', bn: 'দুর্বল' },
  filterDue: { en: 'Due', bn: 'সময় হয়েছে' },
  filterMastered: { en: 'Mastered', bn: 'মুখস্থ' },
  hideAnswers: { en: 'Hide answers', bn: 'উত্তর লুকান' },
  showAnswers: { en: 'Show answers', bn: 'উত্তর দেখান' },
  noResults: { en: 'No facts match that search.', bn: 'এই খোঁজে কিছু পাওয়া যায়নি।' },
  tapToReveal: { en: 'Tap to reveal', bn: 'দেখতে ট্যাপ করুন' },
  totalFacts: { en: 'facts', bn: 'তথ্য' },

  sprintTitle: { en: '4-Hour Sprint', bn: '৪ ঘণ্টার স্প্রিন্ট' },
  sprintIntro: {
    en: 'Watch → quiz → replay weak → mock → sleep. Short, repeated retrieval is what makes it stick.',
    bn: 'দেখুন → কুইজ → দুর্বলগুলো আবার → মক → ঘুম। ছোট ছোট ভাগে বারবার মনে করার চেষ্টাই মনে রাখতে সাহায্য করে।',
  },
  continueReels: { en: 'Continue reels', bn: 'রিল চালিয়ে যান' },
  routeTitle: { en: 'Your 4-hour route', bn: '৪ ঘণ্টার রুটিন' },
  statSeen: { en: 'Facts seen', bn: 'দেখা তথ্য' },
  statMastered: { en: 'Mastered', bn: 'মুখস্থ' },
  statWeak: { en: 'Weak', bn: 'দুর্বল' },
  statReels: { en: 'Reels done', bn: 'সম্পন্ন রিল' },
  statMock: { en: 'Best mock', bn: 'সেরা মক' },
  statMissLoop: { en: 'Miss-Loop queue', bn: 'মিস-লুপ সারি' },
  missLoopTitle: { en: 'Miss-Loop queue', bn: 'মিস-লুপ সারি' },
  missLoopEmpty: {
    en: 'Nothing waiting. Missed quiz items will appear here with the reel where they return.',
    bn: 'কিছু অপেক্ষা করছে না। কুইজে ভুল হলে এখানে দেখা যাবে কোন রিলে সেটি ফিরে আসবে।',
  },
  returnsInReel: { en: 'returns in', bn: 'ফিরবে' },
  weakListTitle: { en: 'Weak facts to replay', bn: 'যে দুর্বল তথ্যগুলো আবার দেখবেন' },
  noWeakYet: {
    en: 'Nothing here yet. Watch a reel and take its quick quiz.',
    bn: 'এখনও কিছু নেই। একটি রিল দেখুন এবং দ্রুত কুইজ দিন।',
  },
  practiceWeak: { en: 'Practice weak', bn: 'দুর্বলগুলো অনুশীলন করুন' },
  settingsTitle: { en: 'Voice & settings', bn: 'ভয়েস ও সেটিংস' },
  voiceLabel: { en: 'Voice', bn: 'ভয়েস' },
  voiceAuto: { en: 'Auto (best available)', bn: 'অটো (সেরা উপলব্ধ)' },
  voiceNoneBn: {
    en: 'No Bengali voice installed — English audio will be used.',
    bn: 'বাংলা ভয়েস নেই — ইংরেজি অডিও ব্যবহার হবে।',
  },
  voiceHint: {
    en: 'Voices come from your browser and device. English and Bengali availability varies by phone.',
    bn: 'ভয়েস আপনার ব্রাউজার ও ডিভাইস থেকে আসে। ফোন অনুযায়ী ইংরেজি ও বাংলা ভয়েসের সুবিধা বদলাতে পারে।',
  },
  autoplayLabel: { en: 'Auto-advance reels', bn: 'রিল নিজে থেকে এগোবে' },
  audioLabel: { en: 'Browser voice (TTS)', bn: 'ব্রাউজার ভয়েস (TTS)' },
  sfxLabel: { en: 'Chimes & feedback sounds', bn: 'ঘণ্টা ও ফিডব্যাক শব্দ' },
  resetProgress: { en: 'Reset all progress', bn: 'সব অগ্রগতি মুছুন' },
  resetConfirm: {
    en: 'Reset all progress? Settings will be kept.',
    bn: 'সব অগ্রগতি মুছবেন? সেটিংস থাকবে।',
  },
  resetDone: { en: 'Progress reset', bn: 'অগ্রগতি মুছে ফেলা হয়েছে' },
  browserTts: { en: 'Browser TTS only · no audio files, no API key', bn: 'শুধু ব্রাউজার TTS · অডিও ফাইল নেই, API key নেই' },
} as const

export type UiKey = keyof typeof UI

export function t(lang: Lang, key: UiKey): string {
  return UI[key][lang]
}
