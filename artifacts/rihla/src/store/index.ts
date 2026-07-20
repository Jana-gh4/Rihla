import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TripWithDays } from '@workspace/api-client-react';
import i18n from '../i18n';

interface UIState {
  language: 'en' | 'ar';
  theme: 'light' | 'dark';
  setLanguage: (lang: 'en' | 'ar') => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      language: 'en',
      theme: 'light',
      setLanguage: (language) => {
        document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = language;
        i18n.changeLanguage(language); // actually switch all translations
        set({ language });
      },
      setTheme: (theme) => {
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(theme);
        set({ theme });
      },
    }),
    {
      name: 'rihla-ui-storage',
      onRehydrateStorage: () => (state) => {
        if (state) {
          document.documentElement.dir = state.language === 'ar' ? 'rtl' : 'ltr';
          document.documentElement.lang = state.language;
          i18n.changeLanguage(state.language);
          const root = window.document.documentElement;
          root.classList.remove('light', 'dark');
          root.classList.add(state.theme);
        }
      },
    }
  )
);

interface TripState {
  currentTrip: TripWithDays | null;
  isGenerating: boolean;
  generatingMessages: string[];
  setCurrentTrip: (trip: TripWithDays | null) => void;
  setGenerating: (isGenerating: boolean) => void;
  addGeneratingMessage: (msg: string) => void;
  clearGeneratingMessages: () => void;
}

export const useTripStore = create<TripState>((set) => ({
  currentTrip: null,
  isGenerating: false,
  generatingMessages: [],
  setCurrentTrip: (trip) => set({ currentTrip: trip }),
  setGenerating: (isGenerating) => set({ isGenerating }),
  addGeneratingMessage: (msg) => set((state) => ({ generatingMessages: [...state.generatingMessages, msg] })),
  clearGeneratingMessages: () => set({ generatingMessages: [] }),
}));

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: Date;
}

interface ChatState {
  isOpen: boolean;
  messages: ChatMessage[];
  conversationId: number | null;
  toggleChat: () => void;
  addMessage: (msg: Omit<ChatMessage, 'id' | 'createdAt'>) => void;
  clearMessages: () => void;
  setConversationId: (id: number | null) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  isOpen: false,
  messages: [],
  conversationId: null,
  toggleChat: () => set((state) => ({ isOpen: !state.isOpen })),
  addMessage: (msg) => set((state) => ({
    messages: [...state.messages, { ...msg, id: Math.random().toString(), createdAt: new Date() }]
  })),
  clearMessages: () => set({ messages: [] }),
  setConversationId: (id) => set({ conversationId: id }),
}));
