import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html'
})
export class Login implements OnInit {

  username = '';
  password = '';
  error = '';
  rememberMe: boolean = false;


  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  login(): void {
    const user = this.authService.login(this.username, this.password, this.rememberMe);

    if (!user) {
      this.error = 'Identifiants invalides ou compte bloqué';
      return;
    }

    this.router.navigate(['/home']);
  }

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('expired')) {
      this.error = 'Votre session a expiré. Veuillez vous reconnecter.';
    }
  }
}
