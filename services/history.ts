import { ChatSession, Message } from '../types';

const STORAGE_KEY = 'domino_chat_history';

export const getHistory = (): ChatSession[] => {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error("Failed to parse history", e);
    return [];
  }
};

export const saveHistory = (sessions: ChatSession[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
};

export const deleteHistorySession = (sessionId: string): ChatSession[] => {
    const sessions = getHistory();
    const updated = sessions.filter(s => s.id !== sessionId);
    saveHistory(updated);
    return updated;
};

export const generateSessionTitle = (messages: Message[]): string => {
    const firstUserMsg = messages.find(m => m.role === 'user');
    if (!firstUserMsg) return 'New Conversation';
    
    let title = firstUserMsg.content.slice(0, 30);
    if (firstUserMsg.content.length > 30) title += '...';
    return title;
};
