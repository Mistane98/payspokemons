import { Component, OnInit } from '@angular/core';
import { NgForOf } from '@angular/common';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';



@Component({
  selector: 'app-users',
  imports: [CommonModule, FormsModule, NgForOf],
  standalone: true,
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class Users implements OnInit {

  users: User[] = [];

  // 👇 ICI
  newUsername: string = '';
  newRole: 'ADMIN' | 'USER' = 'USER';

  constructor(
    private userService: UserService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  goBack() {
  window.history.back();
}

  load(): void {
    this.users = this.userService.getAll();
  }

  toggle(userId: string): void {
    this.userService.toggleActive(userId);
    this.load();
  }

  create(): void {
    try {
      this.userService.add(this.newUsername, this.newRole);
      this.newUsername = '';
      this.newRole = 'USER';
      this.load();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  deleteUser(userId: string): void {
    try {
      const currentUser = this.authService.getCurrentUser();
      if (!currentUser) {
        alert('Vous devez être connecté');
        return;
      }
      
      this.userService.deleteUser(userId, currentUser.id);
      this.load();
    } catch (error: any) {
      alert(error.message);
    }
  }
  resetPassword(userId: string) {
    try {
      this.userService.resetPassword(userId);
      alert('Mot de passe réinitialisé !');
    } catch (error: any) {
      alert(error.message);
    }
  }
}


