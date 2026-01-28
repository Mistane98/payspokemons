import { Component, OnInit } from '@angular/core';
import { FavoriService, FavoriItem } from '../../core/services/favori.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router'; // si tu utilises routerLink


@Component({
  selector: 'app-favoris',
  templateUrl: './favoris.html',
  standalone: true,
  imports: [CommonModule, RouterModule],
  styleUrls: ['./favoris.css']
})

export class FavorisComponent implements OnInit {
  favoris: any[] = [];
  favorisPokemons: any[] = [];
  favorisPays: any[] = [];

  constructor(private favoriService: FavoriService) {}

  ngOnInit(): void {
    this.loadFavoris();
  }

  loadFavoris() {
    this.favoris = this.favoriService.getAll();
    this.favorisPokemons = this.favoris.filter(f => f.type === 'POKEMON');
    this.favorisPays = this.favoris.filter(f => f.type === 'PAYS');
  }

  toggle(fav: any) {
    this.favoriService.toggle(fav);
    this.loadFavoris(); // recharge les tableaux après suppression
  }
}

