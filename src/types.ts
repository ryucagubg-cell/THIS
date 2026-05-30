export interface ChatMessage {
  id: string;
  date: string;       // e.g., "2023-02-24" or "2/24/23"
  time: string;       // e.g., "12:35 PM"
  timestamp: string;  // ISO string or valid Date string
  sender: string;     // original sender name
  message: string;
  isMedia: boolean;
}

export interface ChatStats {
  totalMessages: number;
  messagePerSender: Record<string, number>;
  startDate: string;
  endDate: string;
  activeDaysCount: number;
  busiestMonth: string;
  busiestDate: string;
  peakHour: string; // e.g. "07:00 PM"
  mediaOmitted: number;
  keywordCounts: {
    rahasia: number;
    wkwk: number;
    kepo: number;
    clue: number;
    salting: number;
    kangen: number;
    sayang: number;
    pondok: number;
    mualaf: number;
    nikah: number;
    soklin: number;
  };
  gaps: { start: string; end: string; durationDays: number }[];
}

export interface ChapterData {
  id: number;
  title: string;
  subTitle?: string;
  period: string;
  narrative: string;
  messages: ChatMessage[];
  stickyNote: string;
  moodTag: string;
  decorType?: string;
}

export interface ArchiveLetter {
  id: string;
  date: string;
  sender: string;
  title: string;
  content: string;
  mood: string;
}
