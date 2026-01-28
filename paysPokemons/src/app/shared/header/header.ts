import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';

@Component({
  standalone: true,
  selector: 'app-header',
  imports: [CommonModule, RouterModule],
  template: `
    <header class="bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
      <h1 class="text-lg font-bold">Mon Application</h1>

      <nav class="flex items-center gap-6 relative">
        <a routerLink="/home" class="hover:underline">Accueil</a>
        <a routerLink="/pays" class="hover:underline">Pays</a>
        <a routerLink="/pokemons" class="hover:underline">Pokémons</a>
        <a routerLink="/favoris" class="hover:underline">favoris</a>


        <!-- USER MENU -->
        <div class="relative">
          <button
            (click)="toggleMenu()"
            class="flex items-center gap-2 bg-blue-700 px-3 py-1 rounded hover:bg-blue-800"
          >
            <span>{{ currentUser?.username }}</span>
            <span class="text-sm">▼</span>
          </button>

          <!-- DROPDOWN -->
          <div
            *ngIf="menuOpen"
            class="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded shadow-lg overflow-hidden z-50"
          >

            <!-- ADMIN OPTION -->
            <a
              *ngIf="isAdmin"
              routerLink="/admin/users"
              class="block px-4 py-2 hover:bg-gray-100"
              (click)="closeMenu()"
            >
              👑 Gestion des utilisateurs
            </a>

            <a
              routerLink="/change-password"
              class="block px-4 py-2 hover:bg-gray-100"
              (click)="closeMenu()"
            >
              🔑 Réinitialiser mot de passe
            </a>

            <button
              (click)="logout()"
              class="w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600"
            >
              🚪 Déconnexion
            </button>
          </div>
        </div>
      </nav>
    </header>
  `
})
export class HeaderComponent {

  currentUser: User | null = null;
  menuOpen = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.currentUser = this.authService.getCurrentUser();
  }

  get isAdmin(): boolean {
    return this.currentUser?.role === 'ADMIN';
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
