import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  private hideLayoutRoutes = ['/login', '/register'];

  constructor(private router: Router) {}

  showLayout(): boolean {
    return !this.hideLayoutRoutes.includes(this.router.url);
  }
}