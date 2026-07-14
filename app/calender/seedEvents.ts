export interface EventItem {
  id: string;
  title: string;
  start: string;
  end: string;
}

export const EVENTS_STORAGE_KEY = "events-v2";

export const SEED_EVENTS: EventItem[] = [
  {
    id: "seed-1",
    title: "CS434 - Nền tảng học tập số",
    start: "2026-07-14T07:30",
    end: "2026-07-14T09:30",
  },
  {
    id: "seed-2",
    title: "Prisma & PostgreSQL",
    start: "2026-07-14T13:30",
    end: "2026-07-14T15:30",
  },
  {
    id: "seed-3",
    title: "Next.js App Router",
    start: "2026-07-15T08:00",
    end: "2026-07-15T10:00",
  },
  {
    id: "seed-4",
    title: "Họp nhóm đồ án",
    start: "2026-07-15T14:00",
    end: "2026-07-15T16:00",
  },
  {
    id: "seed-5",
    title: "Thiết kế API lịch học",
    start: "2026-07-16T09:00",
    end: "2026-07-16T11:00",
  },
  {
    id: "seed-6",
    title: "Module Thống kê học tập",
    start: "2026-07-17T10:00",
    end: "2026-07-17T12:00",
  },
  {
    id: "seed-7",
    title: "FullCalendar - Lịch tuần",
    start: "2026-07-17T15:00",
    end: "2026-07-17T17:00",
  },
  {
    id: "seed-8",
    title: "Ôn tập giữa kỳ CS434",
    start: "2026-07-18T08:00",
    end: "2026-07-18T11:00",
  },
];

export function loadEventsFromStorage(): EventItem[] {
  const stored = localStorage.getItem(EVENTS_STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as EventItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      // fall through to seed
    }
  }

  localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(SEED_EVENTS));
  return SEED_EVENTS;
}

export function saveEventsToStorage(events: EventItem[]) {
  localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
}
