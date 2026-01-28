import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  standalone: true,
  selector: 'app-change-password',
  imports: [CommonModule, FormsModule],
  template: `
 <div class="min-h-screen flex items-center justify-center bg-gray-100">
  <div class="max-w-md w-full p-6">
    <h2 class="text-xl font-bold mb-4 text-center">Changer le mot de passe</h2>

    <form (ngSubmit)="change()"
      class="bg-white shadow rounded p-4 space-y-4">

      <input
        type="password"
        placeholder="Ancien mot de passe"
        [(ngModel)]="oldPassword"
        name="old"
        required
        class="w-full px-3 py-2 border rounded"
      />

      <input
        type="password"
        placeholder="Nouveau mot de passe"
        [(ngModel)]="newPassword"
        name="new"
        required
        class="w-full px-3 py-2 border rounded"
      />

      <input
        type="password"
        placeholder="Confirmer le mot de passe"
        [(ngModel)]="confirmPassword"
        name="confirm"
        required
        class="w-full px-3 py-2 border rounded"
      />

      <!-- Boutons -->
      <div class="flex gap-2">

      <button type="submit"
            class="w-1/2 bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
      Changer
    </button>
    <button type="button" (click)="goBack()"
            class="w-1/2 bg-gray-500 text-white py-2 rounded hover:bg-gray-600">
      Retour
    </button>
   
  </div>

    </form>
  </div>
</div>

 
  `
})
export class ChangePassword {

  oldPassword = '';
  newPassword = '';
  confirmPassword = '';

  constructor(
     private authService: AuthService,
     private router: Router
  ) {}

goBack() {
  window.history.back();
}

  change(): void {
    try {
      this.authService.changePassword(
        this.oldPassword,
        this.newPassword,
        this.confirmPassword
      );
      alert('Mot de passe modifié avec succès');
      this.router.navigate(['/home']);
    } catch (e) {
      alert((e as Error).message);
    }
  }
}
