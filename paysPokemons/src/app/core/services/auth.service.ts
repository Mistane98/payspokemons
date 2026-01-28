import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { User } from '../models/user.model';
import { UserService } from './user.service';

const CURRENT_USER_KEY = 'CURRENT_USER';
const SESSION_TIMEOUT = 5 * 1000; // 5 seconds


@Injectable({ providedIn: 'root' })
export class AuthService {

  constructor(
    private storage: StorageService,
    private userService: UserService
  ) {}

  

login(username: string, password: string, rememberMe = false): User | null {
  const users = this.userService.getAll();
  const user = users.find(
    u => u.username === username && u.password === password
  );

  if (!user || !user.active) return null;

  user.lastActivity = Date.now();
  user.rememberMe = rememberMe;

  this.storage.set('CURRENT_USER', user);

  return user;
}



isSessionExpired(): boolean {
  const user = this.getCurrentUser();
  if (!user) return true;

  // 🔥 session permanente
  if (user.rememberMe) return false;

  if (!user.lastActivity) return true;

  const now = Date.now();
  return now - user.lastActivity > SESSION_TIMEOUT;
}



updateActivity(): void {
  const user = this.getCurrentUser();
  if (!user || user.rememberMe) return; // 🔒 ne pas toucher

  user.lastActivity = Date.now();
  this.storage.set('CURRENT_USER', user);

  const users = this.userService.getAll();
  const target = users.find(u => u.id === user.id);
  if (target) {
    target.lastActivity = user.lastActivity;
    this.userService.saveAll(users);
  }
}



autoLogout(): void {
  this.logout();
}


  logout(): void {
    this.storage.remove(CURRENT_USER_KEY);
  }

  getCurrentUser(): User | null {
    return this.storage.get<User>(CURRENT_USER_KEY);
  }

  isAuthenticated(): boolean {
    const user = this.getCurrentUser();
    return user !== null;
  }


  changePassword(oldPass: string, newPass: string, confirm: string): void {
  const user = this.getCurrentUser();
  if (!user) throw new Error('Non authentifié');

  if (user.password !== oldPass) {
    throw new Error('Ancien mot de passe incorrect');
  }

  if (newPass !== confirm) {
    throw new Error('Les mots de passe ne correspondent pas');
  }

  const users = this.userService.getAll();
  const target = users.find(u => u.id === user.id);
  if (!target) return;

  target.password = newPass;
  this.userService.saveAll(users);
  this.storage.set('CURRENT_USER', target);
}

}
