export type Lang = 'en' | 'bn';

export interface LocalText {
  en: string;
  bn: string;
}

export type Category = 'ca' | 'wb' | 'hist' | 'static';

export interface Fact {
  id: string;
  cat: Category;
  group: string;
  q: LocalText;
  a: LocalText;
  hook: LocalText;
  icon: string;
  pyq: boolean;
}

export interface Reel {
  id: string;
  title: LocalText;
  kicker: LocalText;
  mnemonic: LocalText;
  icon: string;
  accent: string;
  factIds: string[];
}

export interface QuizQuestion {
  id: string;
  factIds: string[];
  q: LocalText;
  opts: LocalText[];
  ans: number;
  exp: LocalText;
}

export type QuizItem =
  | {
      kind: 'mcq';
      key: string;
      id: string;
      question: QuizQuestion;
      factIds: string[];
      isMissLoop: boolean;
    }
  | {
      kind: 'recall';
      key: string;
      id: string;
      fact: Fact;
      factIds: string[];
      isMissLoop: boolean;
    };

export type Grade = 'again' | 'hard' | 'good' | 'easy';

export interface FactProgress {
  box: number;
  due: number;
  seen: number;
  correct: number;
  wrong: number;
  lastSeen: number;
}

export interface MissLoopItem {
  key: string;
  kind: 'mcq' | 'recall';
  refId: string;
  dueReelId: string;
  fromReelId: string;
  misses: number;
}

export interface Settings {
  lang: Lang;
  voiceURI: string;
  rate: number;
  autoplay: boolean;
  audio: boolean;
  sfx: boolean;
}

export interface SprintState {
  version: number;
  progress: Record<string, FactProgress>;
  missLoop: MissLoopItem[];
  completedReels: string[];
  lastReelId: string | null;
  bestMock: number | null;
  settings: Settings;
  updatedAt: number;
}
