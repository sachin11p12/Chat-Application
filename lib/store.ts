import { create } from 'zustand';
import { User, Message } from './types';

interface ChatStore {
  currentUser: string;
  users: User[];
  messages: Message[];
  activeChat: string | null;
  pendingRequest: {
    requestId: string;
    fromUser: string;
    fromUserId: string;
  } | null;
  
  setCurrentUser: (userId: string) => void;
  setUsers: (users: User[]) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setActiveChat: (userId: string | null) => void;
  setPendingRequest: (request: {
    requestId: string;
    fromUser: string;
    fromUserId: string;
  } | null) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  currentUser: '',
  users: [],
  messages: [],
  activeChat: null,
  pendingRequest: null,
  
  setCurrentUser: (userId) => set({ currentUser: userId }),
  
  setUsers: (users) => set({ users }),
  
  setMessages: (messages) => set({ messages }),
  
  addMessage: (message) => 
    set((state) => ({ 
      messages: [...state.messages, message] 
    })),
  
  setActiveChat: (userId) => set({ activeChat: userId }),
  
  setPendingRequest: (request) => set({ pendingRequest: request }),
  
  clearChat: () => set({ 
    messages: [], 
    activeChat: null,
    pendingRequest: null 
  }),
}));