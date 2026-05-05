import { create } from 'zustand';

interface AuthState {
  token: string | null;
  user: any | null;
  login: (token: string, user: any) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

function safeParseUser(raw: string | null): any | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export const useAuth = create<AuthState>((set) => ({
  token: typeof window !== 'undefined' ? localStorage.getItem('khang_token') : null,
  user: typeof window !== 'undefined' ? safeParseUser(localStorage.getItem('khang_user')) : null,
  isAuthenticated: typeof window !== 'undefined' ? !!localStorage.getItem('khang_token') : false,
  login: (token, user) => {
    localStorage.setItem('khang_token', token);
    localStorage.setItem('khang_user', JSON.stringify(user));
    set({ token, user, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('khang_token');
    localStorage.removeItem('khang_user');
    set({ token: null, user: null, isAuthenticated: false });
  }
}));
