import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class ClientGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (this.authService.isClient()) {
      return true;
    }
    
    // Si l'utilisateur est un prestataire, on le redirige vers son dashboard
    if (this.authService.isPrestataire()) {
      this.router.navigate(['/dashboard']);
      return false;
    }

    // Si l'utilisateur est un admin, on le redirige vers l'admin panel
    if (this.authService.isAdmin()) {
      this.router.navigate(['/admin']);
      return false;
    }

    // Par défaut, retour à l'accueil
    this.router.navigate(['/']);
    return false;
  }
}
