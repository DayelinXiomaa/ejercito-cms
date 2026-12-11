import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import initialEvents from '../data/timeline.json';
import { CMS_URL, api } from '../admin/api';
import { CmsStorageManager } from '../services/CmsStorageManager';

export interface TimelineEvent {
  id: number;
  year: number;
  month: string;
  displayDate?: string;
  actionText?: string;
  title: string;
  subtitle: string;
  thumbnail: string;
  image: string;
  gallery: string[];
  audio?: string;
  video?: string;
  description: string;
  location: string;
  category: string;
  hero: string;
  coordinates: { lat: number; lng: number };
  language: {
    es: { title: string; subtitle: string; description: string; actionText?: string };
    en: { title: string; subtitle: string; description: string; actionText?: string };
    qu: { title: string; subtitle: string; description: string; actionText?: string };
  };
}

export interface YearRange {
  key: string;
  label: string;
  from: number | null;
  to: number | null;
}

export const YEAR_RANGES: YearRange[] = [
  { key: 'TODOS', label: 'Todos los Hitos', from: null, to: null },
  { key: '1821-1879', label: '1821 – 1879', from: 1821, to: 1879 },
  { key: '1880-1900', label: '1880 – 1900', from: 1880, to: 1900 },
  { key: '1901-1950', label: '1901 – 1950', from: 1901, to: 1950 },
  { key: '1951-1980', label: '1951 – 1980', from: 1951, to: 1980 },
  { key: '1981-2000', label: '1981 – 2000', from: 1981, to: 2000 },
  { key: 'ACTUALIDAD', label: 'Actualidad', from: 2001, to: null },
];

export function eventBelongsToRange(ev: TimelineEvent, range: YearRange): boolean {
  if (range.from === null) return true;
  if (ev.id === 0) return true;
  if (ev.year < range.from) return false;
  if (range.to !== null && ev.year > range.to) return false;
  return true;
}

export interface ActiveVideo {
  url: string;
  title: string;
  event?: TimelineEvent;
}

interface TimelineContextType {
  events: TimelineEvent[];
  selectedEvent: TimelineEvent | null;
  setSelectedEvent: (ev: TimelineEvent | null) => void;
  activeVideo: ActiveVideo | null;
  setActiveVideo: (video: ActiveVideo | null) => void;
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
  activeRange: string;
  setActiveRange: (range: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  cmsOpen: boolean;
  setCmsOpen: (open: boolean) => void;
  addEvent: (ev: Omit<TimelineEvent, 'id'>) => void;
  updateEvent: (ev: TimelineEvent) => void;
  deleteEvent: (id: number) => void;
  reloadTimeline: () => Promise<void>;
  saveEvents: (newEvents: TimelineEvent[]) => Promise<boolean>;
}

const TimelineContext = createContext<TimelineContextType | undefined>(undefined);

function parseEvents(data: unknown): TimelineEvent[] | null {
  let list: TimelineEvent[] | null = null;
  if (Array.isArray(data) && data.length > 0) {
    list = data as TimelineEvent[];
  } else if (data && typeof data === 'object' && Array.isArray((data as { events?: unknown }).events)) {
    list = (data as { events: TimelineEvent[] }).events;
  }
  if (!list) return null;

  // Sincronizar campos de video iniciales si la caché no los tenía
  const initialMap = new Map((initialEvents as TimelineEvent[]).map(e => [e.id, e]));
  return list.map(e => {
    const init = initialMap.get(e.id);
    if (init && init.video && !e.video) {
      return { ...e, video: init.video };
    }
    return e;
  });
}

export const TimelineProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [events, setEvents] = useState<TimelineEvent[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('cms_content_timeline');
      if (saved) {
        try {
          const parsed = parseEvents(JSON.parse(saved));
          if (parsed) return parsed;
        } catch {}
      }
    }
    return initialEvents as TimelineEvent[];
  });

  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);
  const [activeVideo, setActiveVideo] = useState<ActiveVideo | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('TODOS');
  const [activeRange, setActiveRange] = useState<string>('TODOS');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cmsOpen, setCmsOpen] = useState<boolean>(false);

  const reloadTimeline = async () => {
    // 1. Carga inmediata desde almacenamiento persistente (APK / Offline)
    const local = CmsStorageManager.loadContent<unknown>('timeline', 'principal', null);
    if (local) {
      const parsed = parseEvents(local);
      if (parsed) setEvents(parsed);
    }

    // 2. Sincronización en segundo plano con servidor CMS si está disponible
    try {
      const res = await fetch(`${CMS_URL}/api/content/timeline`);
      if (res.ok) {
        const remote = await res.json();
        const parsed = parseEvents(remote);
        if (parsed) {
          setEvents(parsed);
          CmsStorageManager.saveContent('timeline', 'principal', parsed);
        }
      }
    } catch {
      // Modo offline autónomo (APK)
    }
  };

  useEffect(() => {
    reloadTimeline();
    // Suscripción reactiva a cambios desde el CMS (Admin Panel)
    const unsubscribe = CmsStorageManager.onContentChange((detail) => {
      if (detail.screen === 'timeline' || detail.screen === '*') {
        reloadTimeline();
      }
    });
    return unsubscribe;
  }, []);

  const saveEvents = async (newEvents: TimelineEvent[]): Promise<boolean> => {
    const sorted = [...newEvents].sort((a, b) => a.year - b.year);
    setEvents(sorted);
    CmsStorageManager.saveContent('timeline', 'principal', sorted);
    try {
      await api.saveContent('timeline', sorted);
    } catch {
      // Guardado localmente garantizado
    }
    return true;
  };

  const addEvent = (newEvent: Omit<TimelineEvent, 'id'>) => {
    const nextId = events.length > 0 ? Math.max(...events.map((e) => e.id)) + 1 : 1;
    const created: TimelineEvent = { ...newEvent, id: nextId } as TimelineEvent;
    const nextList = [...events, created].sort((a, b) => a.year - b.year);
    saveEvents(nextList);
  };

  const updateEvent = (updated: TimelineEvent) => {
    const nextList = events.map((e) => (e.id === updated.id ? updated : e)).sort((a, b) => a.year - b.year);
    if (selectedEvent?.id === updated.id) {
      setSelectedEvent(updated);
    }
    saveEvents(nextList);
  };

  const deleteEvent = (id: number) => {
    const nextList = events.filter((e) => e.id !== id);
    if (selectedEvent?.id === id) {
      setSelectedEvent(null);
    }
    saveEvents(nextList);
  };

  return (
    <TimelineContext.Provider
      value={{
        events,
        selectedEvent,
        setSelectedEvent,
        activeVideo,
        setActiveVideo,
        activeCategory,
        setActiveCategory,
        activeRange,
        setActiveRange,
        searchQuery,
        setSearchQuery,
        cmsOpen,
        setCmsOpen,
        addEvent,
        updateEvent,
        deleteEvent,
        reloadTimeline,
        saveEvents,
      }}
    >
      {children}
    </TimelineContext.Provider>
  );
};

export const useTimeline = () => {
  const ctx = useContext(TimelineContext);
  if (!ctx) throw new Error('useTimeline must be used within TimelineProvider');
  return ctx;
};
