import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class PrestataireGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (this.authService.isPrestataire()) {
      return true;
    }
    // Si l'utilisateur est client, on le redirige vers l'explorateur
    if (this.authService.isClient()) {
      this.router.navigate(['/explorer']);
      return false;
    }

    // Si l'utilisateur est admin, on le redirige vers l'admin panel
    if (this.authService.isAdmin()) {
      this.router.navigate(['/admin']);
      return false;
    }
    // Par défaut, retour à l'accueil
    this.router.navigate(['/']);
    return false;
  }
}
