export interface User {
  id: string;
  username: string;
  password: string;
  role: 'ADMIN' | 'USER';
  active: boolean;
  lastActivity?: number;
  rememberMe?: boolean; // ✅ AJOUT
}
