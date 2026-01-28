import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { Subscription, distinctUntilChanged, finalize, map, of, switchMap, tap } from 'rxjs';
import { PaysService, PaysDetail } from '../list-pays/services/countries';
import { WeatherNow, WeatherService } from '../list-pays/services/weather.service';
// import { ElevationService } from '../elevation.service';

@Component({
  selector: 'app-details-pays',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
<div class="min-h-screen bg-gradient-to-br from-pink-400 via-cyan-400 to-indigo-500 py-10">
  <div class="max-w-6xl mx-auto px-4">

    <a class="text-white font-semibold mb-6 inline-block hover:underline" routerLink="/pays">
      ← Retour à la liste
    </a>

    @if (error) {
      <div class="bg-red-500/20 text-white p-4 rounded-xl backdrop-blur">
        {{ error }}
      </div>
    }

    @if (!error && pays) {

      <!-- HERO -->
      <div class="flex flex-col md:flex-row items-center gap-6 p-6 rounded-3xl backdrop-blur-xl bg-white/20 border border-white/30 shadow-xl mb-8">
        <img [src]="pays.flags.png" class="w-52 h-36 object-cover rounded-xl shadow-lg">
        <div class="text-white text-center md:text-left">
          <h1 class="text-4xl font-extrabold drop-shadow">{{ pays.name.common }}</h1>
          <p class="text-cyan-200 text-lg mt-1">{{ pays.region }}</p>
          <p class="text-sm opacity-80 mt-1">{{ pays.subregion }}</p>
        </div>
      </div>

      <!-- CONTENU PRINCIPAL -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-16 mb-8">

        <!-- INFOS -->
        <div class="glass-card">
          <h2 class="text-xl font-bold mb-4 text-cyan-300">📌 Informations générales</h2>
          <div class="row"><span>Nom officiel</span><strong>{{ pays.name.official }}</strong></div>
          <div class="row"><span>Capitale</span><strong>{{ pays.capital?.[0] }}</strong></div>
          <div class="row"><span>Population</span><strong>{{ pays.population | number }}</strong></div>
          <div class="row"><span>Superficie</span><strong>{{ pays.area | number }} km²</strong></div>
        </div>

        <!-- COORDONNÉES -->
        <div class="glass-card">
          <h2 class="text-xl font-bold mb-4 text-purple-300">🧭 Localisation</h2>
          <div class="row"><span>Latitude</span><strong>{{ pays.latlng?.[0] }}</strong></div>
          <div class="row"><span>Longitude</span><strong>{{ pays.latlng?.[1] }}</strong></div>
        </div>
      </div>

      <!-- MÉTÉO GRAND FORMAT -->
      <div class="glass-card text-center">
        <h2 class="text-2xl font-bold text-yellow-300 mb-4">☀️ Météo actuelle</h2>

        @if (weatherLoading) {
          <p class="animate-pulse">Chargement météo...</p>
        }

        @if (weatherError) {
          <p class="text-red-300">{{ weatherError }}</p>
        }

        @if (!weatherLoading && weather) {
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-white">
            <div>
              <p class="text-sm opacity-70">Température</p>
              <p class="text-xl font-bold">{{ weather.temperature }}°C</p>
            </div>
            <div>
              <p class="text-sm opacity-70">Climat</p>
              <p class="text-xl font-bold">{{ weather.description }}</p>
            </div>
            <div>
              <p class="text-sm opacity-70">Humidité</p>
              <p class="text-xl font-bold">{{ weather.humidity }}%</p>
            </div>
            <div>
              <p class="text-sm opacity-70">Vent</p>
              <p class="text-xl font-bold">{{ weather.windSpeed }} m/s</p>
            </div>
          </div>
        }
      </div>

    }
  </div>
</div>


  `,
  styles: [`
    .detail-container{max-width:1100px;margin:0 auto;padding:2rem 1rem}
    .back{display:inline-block;margin-bottom:1rem;text-decoration:none;color:#2563eb;font-weight:700}
    .loading,.error{padding:1rem;text-align:center}
    .error{color:#b91c1c}
    .hero{display:flex;gap:1rem;align-items:center;border:1px solid #e9ecef;border-radius:16px;background:#fff;box-shadow:0 10px 24px rgba(0,0,0,.06);padding:1rem}
    .flag{width:160px;height:110px;flex:0 0 auto;border-radius:12px;overflow:hidden;border:1px solid #eef2f7}
    .flag img{width:100%;height:100%;object-fit:cover}
    .hero-info h1{margin:0 0 .25rem;color:#0b1220}
    .meta{margin:0;color:#556}
    .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem;margin-top:1rem}
    .card{background:#fff;border:1px solid #e9ecef;border-radius:16px;padding:1rem;box-shadow:0 10px 24px rgba(0,0,0,.05)}
    .card h2{margin:0 0 .75rem;font-size:1.1rem;color:#0b1220}
    .row{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.5rem 0;border-top:1px solid #f1f5f9}
    .row:first-of-type{border-top:0}
    .row span{color:#556}
    .muted{color:#556}
    @media (max-width: 900px){.grid{grid-template-columns:1fr}.flag{width:140px}}
  `]
})
export class DetailsPays implements OnInit {
  private route = inject(ActivatedRoute);
  private paysService = inject(PaysService);
  private weatherService = inject(WeatherService);
  private platformId = inject(PLATFORM_ID);

  pays: PaysDetail | null = null;
  loading = true;
  error = '';

  weather: WeatherNow | null = null;
  weatherLoading = false;
  weatherError = '';



  private coords: { lat: number; lon: number } | null = null;

  private weatherSub?: Subscription;
  private elevationSub?: Subscription;

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((params) => (params.get('code') || '').trim().toUpperCase()),
        distinctUntilChanged(),
        tap((code) => {
          // Reset état à chaque navigation
          this.error = '';
          this.loading = true;

          this.weatherSub?.unsubscribe();
          this.elevationSub?.unsubscribe();
          this.weatherLoading = false;
          this.weather = null;
          this.weatherError = '';
          this.coords = null;

          // Affichage instantané (si on vient de la liste)
          if (code) {
            const cached = this.paysService.getCachedPaysFromList(code);
            if (cached) this.pays = cached;
            else this.pays = null;
          } else {
            this.pays = null;
          }

          if (isPlatformBrowser(this.platformId)) {
            console.log('[Pays] navigation:', code);
          }
        }),
        switchMap((code) => {
          // Watchdog anti-chargement infini pour CE pays
          const startedAt = Date.now();
          const watchdog = setTimeout(() => {
            if (this.loading) {
              this.error = 'Le chargement du pays prend trop de temps. Vérifie ta connexion ou réessaie.';
              this.loading = false;
            }
          }, 10000);

          if (!code) {
            clearTimeout(watchdog);
            this.error = 'Pays introuvable.';
            this.loading = false;
            return of(null);
          }

          return this.paysService.getPaysDetail(code).pipe(
            finalize(() => {
              clearTimeout(watchdog);
              this.loading = false;
              if (isPlatformBrowser(this.platformId)) {
                console.log('[Pays] fin chargement:', code, `${Date.now() - startedAt}ms`);
              }
            })
          );
        })
      )
      .subscribe({
        next: (data: PaysDetail | null) => {
          if (!data) return;
          this.pays = data;
          this.resolveCoords();
          this.loadWeatherIfPossible();
        },
        error: (err: unknown) => {
          // Si on a déjà un fallback (cache liste), on évite de bloquer l'écran
          if (!this.pays) {
            this.error = 'Impossible de charger le détail du pays.';
          }
          this.loading = false;

          if (isPlatformBrowser(this.platformId)) {
            console.error('Erreur détail pays:', err);
          }
        }
      });
  }

  private loadWeatherIfPossible(): void {
    // Reset état UI à chaque tentative
    this.weather = null;
    this.weatherError = '';

    if (!this.coords) {
      this.weatherError = 'Coordonnées indisponibles pour la météo.';
      return;
    }

    const { lat, lon } = this.coords;

    this.weatherLoading = true;
    this.weatherSub?.unsubscribe();
    this.weatherSub = this.weatherService
      .getCurrentWeather(lat, lon)
      .pipe(finalize(() => (this.weatherLoading = false)))
      .subscribe({
        next: (data: WeatherNow) => {
          this.weather = data;
        },
        error: (err: unknown) => {
          this.weatherError = this.weatherService.formatError(err);

          if (isPlatformBrowser(this.platformId)) {
            console.error('Erreur météo:', err);
          }
        }
      });
  }

  private resolveCoords(): void {
    const latlng = this.pays?.latlng;
    const cap = this.pays?.capitalInfo?.latlng;
    const picked = (Array.isArray(latlng) && latlng.length >= 2) ? latlng : cap;

    if (!picked || picked.length < 2) {
      this.coords = null;
      return;
    }

    const lat = picked[0];
    const lon = picked[1];
    if (typeof lat !== 'number' || typeof lon !== 'number') {
      this.coords = null;
      return;
    }

    this.coords = { lat, lon };
  }

 
}
