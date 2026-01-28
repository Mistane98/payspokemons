import { Routes } from '@angular/router';

import { Login } from './auth/login/login';
import { Home } from './pages/home/home';
import { ChangePassword } from './pages/home/change-password/change-password';

import { Users } from './admin/users/users';

import { AuthGuard } from './core/guards/auth.guard';
import { AdminGuard } from './core/guards/admin.guard';
import { DetailsPays } from './pages/pays/details-pays/details-pays';
import { ListPays } from './pages/pays/list-pays/list-pays/list-pays';
import { PokemonDetails } from './pages/pokemons/pokemon-details/pokemon-details';
import { PokemonsList } from './pages/pokemons/pokemons-list/pokemons-list';
import { MainLayout } from './shared/main-layout/main-layout';
import { FavorisComponent } from './pages/favoris/favoris';

export const routes: Routes = [

  // redirection par défaut
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // ❌ SANS HEADER / FOOTER
  { path: 'login', component: Login },

  {
    path: 'change-password',
    component: ChangePassword,
    canActivate: [AuthGuard]
  },

  // ✅ USER AVEC HEADER / FOOTER
  {
    path: '',
    component: MainLayout,
    canActivate: [AuthGuard],
    children: [
      { path: 'home', component: Home },
      { path: 'pays', component: ListPays },
      { path: 'pays/:code', component: DetailsPays },
      { path: 'pokemons', component: PokemonsList },
      { path: 'pokemons/:name', component: PokemonDetails },
      { path: 'favoris', component: FavorisComponent },

      // 👉 ici tu ajouteras toutes les futures pages user
    ]
  },

  // ❌ ADMIN SANS HEADER / FOOTER
  {
    path: 'admin/users',
    component: Users,
    canActivate: [AuthGuard, AdminGuard]
  },

  // fallback
  { path: '**', redirectTo: 'home' }
];
