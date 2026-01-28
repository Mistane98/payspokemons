import { Injectable } from '@angular/core';
import { StorageService } from './storage.service';
import { User } from '../models/user.model';
import { Observable } from 'rxjs';


const USERS_KEY = 'USERS';

@Injectable({ providedIn: 'root' })
export class UserService {

  constructor(private storage: StorageService) {}

  getAll(): User[] {
    return this.storage.get<User[]>(USERS_KEY) || [];
  }

  saveAll(users: User[]): void {
    this.storage.set(USERS_KEY, users);
  }

  usersExist(): boolean {
    return this.getAll().length > 0;
  }

initUsers(): void {
  const users = this.getAll();

  if (users.length > 0) return; // déjà initialisé

  const admin = {
    id: crypto.randomUUID(),
    username: 'admin',
    password: 'admin123',
    role: 'ADMIN' as const,
    active: true,
    rememberMe: false,
    lastActivity: Date.now()
  };

  this.saveAll([admin]);
}


  toggleActive(userId: string): void {
    const users = this.getAll();
    const user = users.find(u => u.id === userId);

    if (!user) return;

    user.active = !user.active;
    this.saveAll(users);
  }

  
add(username: string, role: 'ADMIN' | 'USER'): void {
  const users = this.getAll();

  const exists = users.some(u => u.username === username);
  if (exists) {
    throw new Error('Utilisateur déjà existant');
  }

  users.push({
  id: crypto.randomUUID(),
  username,
  password: '123456', // mot de passe par défaut
  role,
  active: true,        // obligatoire selon le model
  rememberMe: true // obligatoire aussi
});


  this.saveAll(users);
}



deleteUser(userId: string, currentUserId: string): void {
  const users = this.getAll();

  if (userId === currentUserId) {
    throw new Error("Vous ne pouvez pas supprimer votre propre compte !");
  }

  const userToDelete = users.find(u => u.id === userId);
  if (!userToDelete) {
    throw new Error("Utilisateur introuvable");
  }

  if (userToDelete.role === 'ADMIN') {
    const adminCount = users.filter(u => u.role === 'ADMIN').length;
    if (adminCount <= 1) {
      throw new Error("Impossible de supprimer le dernier admin !");
    }
  }

  this.saveAll(users.filter(u => u.id !== userId));
}

// 🔐 Réinitialiser le mot de passe
  resetPassword(userId: string): User {
    const users = this.getAll();

    // Trouver l'utilisateur
    const user = users.find(u => u.id === userId);
    if (!user) {
      throw new Error('Utilisateur introuvable');
    }

    // Réinitialiser le mot de passe par défaut
    user.password = '123456';

    // Sauvegarder la liste mise à jour
    this.saveAll(users);

    return user;
  }

  

}
