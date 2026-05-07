import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { MessageService } from '../../core/services/message.service';
import { User } from '../../core/models/user.model';
import { Subscription, combineLatest } from 'rxjs';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  toggleMenu: boolean = false;
  unreadNotifications = 0;
  private subs = new Subscription();

  constructor(
    public authService: AuthService,
    public router: Router,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    // Un seul abonnement combiné → pas de fuite mémoire
    const sub = combineLatest([
      this.authService.currentUser$,
      this.messageService.notifications$
    ]).subscribe(([user, notifs]) => {
      this.currentUser = user;
      if (user) {
        this.unreadNotifications = notifs.filter(
          n => !n.read && String(n.userId) === String(user.id)
        ).length;
      } else {
        this.unreadNotifications = 0;
      }
    });
    this.subs.add(sub);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  toggleDropdown(): void {
    this.toggleMenu = !this.toggleMenu;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  getInitials(user: User): string {
    return (user.prenom?.charAt(0) || '') + (user.nom?.charAt(0) || '');
  }
}