import { Injectable } from '@angular/core';

export type FavoriType = 'POKEMON' | 'PAYS';

export interface FavoriItem {
  id: string;        // ex: "pikachu" ou "FRA"
  type: FavoriType; // 'POKEMON' ou 'PAYS'
  name: string;
  image?: string;
}

@Injectable({
  providedIn: 'root'
})
export class FavoriService {

  private storageKey = 'favoris';
  private favoris: FavoriItem[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    const data = localStorage.getItem(this.storageKey);
    if (data) {
      this.favoris = JSON.parse(data);
    }
  }

  private saveToStorage() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.favoris));
  }

  getAll(): FavoriItem[] {
    return this.favoris;
  }

  getByType(type: FavoriType): FavoriItem[] {
    return this.favoris.filter(f => f.type === type);
  }

  isFavori(id: string, type: FavoriType): boolean {
    return this.favoris.some(f => f.id === id && f.type === type);
  }

  add(item: FavoriItem) {
    if (!this.isFavori(item.id, item.type)) {
      this.favoris.push(item);
      this.saveToStorage();
    }
  }

  remove(id: string, type: FavoriType) {
    this.favoris = this.favoris.filter(f => !(f.id === id && f.type === type));
    this.saveToStorage();
  }

  toggle(item: FavoriItem) {
    if (this.isFavori(item.id, item.type)) {
      this.remove(item.id, item.type);
    } else {
      this.add(item);
    }
  }
}
