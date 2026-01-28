import { Component, HostListener } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { UserService } from './core/services/user.service';


@Component({
  selector: 'app-root',
  template: `<router-outlet></router-outlet>`,
  imports: [RouterOutlet],
  standalone: true,
})
export class App {

  constructor(
    private authService: AuthService,
    private router: Router,
    private userService: UserService
  ) {
    this.userService.initUsers();
    this.startSessionWatcher();
  }

  // 👂 toute activité utilisateur
  @HostListener('document:click')
  @HostListener('document:keydown')
  @HostListener('document:mousemove')
  refreshSession(): void {
    this.authService.updateActivity();
  }

  startSessionWatcher(): void {
    setInterval(() => {
      if (
        this.authService.isAuthenticated() &&
        this.authService.isSessionExpired()
      ) {
        this.authService.logout();
        this.router.navigate(['/login'], {
          queryParams: { expired: '1' }
        });
      }
    }, 30_00);
  }
}
