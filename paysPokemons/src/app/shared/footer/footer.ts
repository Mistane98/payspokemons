import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-footer',
  imports: [CommonModule],
  template: `
    <footer class="bg-gray-100 text-center text-sm text-gray-600 py-3">
      © {{ year }} Mon Application — Tous droits réservés
    </footer>
  `
})
export class FooterComponent {
  year = new Date().getFullYear();
}
