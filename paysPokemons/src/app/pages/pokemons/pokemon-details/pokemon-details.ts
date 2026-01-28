import { CommonModule } from '@angular/common';
import { isPlatformBrowser } from '@angular/common';
import { Component, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { distinctUntilChanged, finalize, map, of, switchMap, tap } from 'rxjs';

import { PokemonDetail, PokemonService } from '../services/pokemon.service';

@Component({
  selector: 'app-detail-pokemon',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
   <div class="min-h-screen bg-gradient-to-br from-cyan-400 via-purple-500 to-pink-500 py-10 px-4">
  <a routerLink="/pokemons" class="text-white font-bold text-lg mb-6 inline-block">← Retour à la liste</a>

  <div *ngIf="loading" class="text-center text-white text-xl font-bold">Chargement...</div>
  <div *ngIf="error" class="text-center text-red-200 font-bold">{{ error }}</div>

  <div *ngIf="pokemon" class="max-w-5xl mx-auto backdrop-blur-xl bg-white/20 border border-white/30 rounded-3xl shadow-2xl p-8">

    <!-- HERO -->
    <div class="flex flex-col md:flex-row items-center gap-6 mb-10">
      <img [src]="pokemon.officialArtwork"
           class="w-56 drop-shadow-[0_0_20px_cyan]"
           alt="{{ pokemon.name }}">

      <div>
        <h1 class="text-5xl font-extrabold text-white capitalize">{{ pokemon.name }}</h1>

        <div class="flex flex-wrap gap-2 mt-3">
          <span *ngFor="let t of pokemon.types"
                class="px-4 py-1 rounded-full bg-cyan-400/20 border border-cyan-300 text-white font-bold uppercase tracking-wide">
            {{ t }}
          </span>
        </div>
      </div>
    </div>

    <!-- INFOS + ABILITIES -->
    <div class="grid md:grid-cols-2 gap-6 mb-10">

      <div class="bg-white/20 rounded-2xl p-6 border border-white/30">
        <h2 class="text-3xl font-extrabold text-white mb-4">📏 Informations</h2>
        <p class="text-white text-lg font-bold">Taille : {{ pokemon.height }}</p>
        <p class="text-white text-lg font-bold">Poids : {{ pokemon.weight }}</p>
      </div>

      <div class="bg-white/20 rounded-2xl p-6 border border-white/30">
        <h2 class="text-3xl font-extrabold text-white mb-4">✨ Capacités</h2>
        <div class="flex flex-wrap gap-2">
          <span *ngFor="let a of pokemon.abilities"
                class="px-3 py-1 rounded-full bg-purple-400/30 text-white font-bold">
            {{ a }}
          </span>
        </div>
      </div>

    </div>

    <!-- STATS EN BAS -->
    <div class="bg-black/30 rounded-2xl p-6 border border-cyan-300 shadow-[0_0_25px_cyan]">
      <h2 class="text-4xl font-extrabold text-cyan-300 mb-6 text-center">📊 Statistiques</h2>

      <div class="space-y-4">

        <div>
          <div class="flex justify-between text-white font-bold text-lg">
            <span>❤️ Vie</span><span>{{ pokemon.stats.hp }}</span>
          </div>
          <div class="h-3 bg-white/20 rounded">
            <div class="h-3 bg-cyan-400 rounded" [style.width.%]="pokemon.stats.hp / 2"></div>
          </div>
        </div>

        <div>
          <div class="flex justify-between text-white font-bold text-lg">
            <span>⚔️ Attaque</span><span>{{ pokemon.stats.attack }}</span>
          </div>
          <div class="h-3 bg-white/20 rounded">
            <div class="h-3 bg-red-400 rounded" [style.width.%]="pokemon.stats.attack / 2"></div>
          </div>
        </div>

        <div>
          <div class="flex justify-between text-white font-bold text-lg">
            <span>🛡️ Défense</span><span>{{ pokemon.stats.defense }}</span>
          </div>
          <div class="h-3 bg-white/20 rounded">
            <div class="h-3 bg-green-400 rounded" [style.width.%]="pokemon.stats.defense / 2"></div>
          </div>
        </div>

        <div>
          <div class="flex justify-between text-white font-bold text-lg">
            <span>⚡ Vitesse</span><span>{{ pokemon.stats.speed }}</span>
          </div>
          <div class="h-3 bg-white/20 rounded">
            <div class="h-3 bg-yellow-400 rounded" [style.width.%]="pokemon.stats.speed / 2"></div>
          </div>
        </div>

      </div>
    </div>

  </div>
</div>


  `
})
export class PokemonDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private pokemonService = inject(PokemonService);
  private platformId = inject(PLATFORM_ID);

  pokemon: PokemonDetail | null = null;
  loading = true;
  error = '';
  currentName = '';

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((params) => (params.get('name') || '').trim().toLowerCase()),
        distinctUntilChanged(),
        tap((name) => {
          this.currentName = name;
          this.pokemon = null;
          this.error = '';
          this.loading = true;

          if (isPlatformBrowser(this.platformId)) {
            console.log('[Pokémon] navigation:', name);
          }
        }),
        switchMap((name) => {
          // Watchdog anti-chargement infini pour CE pokémon
          const startedAt = Date.now();
          const watchdog = setTimeout(() => {
            if (this.loading) {
              this.error = 'Le chargement du pokémon prend trop de temps. Vérifie ta connexion ou réessaie.';
              this.loading = false;
            }
          }, 10000);

          if (!name) {
            clearTimeout(watchdog);
            this.error = 'Pokémon introuvable.';
            this.loading = false;
            return of(null);
          }

          return this.pokemonService.getPokemonDetail(name).pipe(
            finalize(() => {
              clearTimeout(watchdog);
              this.loading = false;
              if (isPlatformBrowser(this.platformId)) {
                console.log('[Pokémon] fin chargement:', name, `${Date.now() - startedAt}ms`);
              }
            })
          );
        })
      )
      .subscribe({
        next: (data: PokemonDetail | null) => {
          if (data) this.pokemon = data;
        },
        error: (err: unknown) => {
          if (err instanceof HttpErrorResponse && err.status === 404) {
            this.error = `Pokémon introuvable: ${this.currentName}`;
            return;
          }
          this.error = 'Impossible de charger le détail du pokémon.';
          console.error('Erreur détail pokémon:', err);
        }
      });
  }
}
