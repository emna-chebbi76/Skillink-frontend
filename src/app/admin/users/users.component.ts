import { Component, OnInit } from '@angular/core';
import { AdminService, User } from '../services/admin.service';

@Component({
  selector: 'app-admin-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class AdminUsersComponent implements OnInit {

  clients:      User[] = [];
  prestataires: User[] = [];
  loading = true;
  error   = '';
  searchClient      = '';
  searchPrestataire = '';

  // Pagination prestataires
  pagePrestataire    = 0;
  pageSizePrestataire = 6;

  // Pagination clients
  pageClient    = 0;
  pageSizeClient = 6;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.adminService.getUsers().subscribe({
      next: (users) => {
        this.clients      = users.filter(u => u.role === 'client');
        this.prestataires = users.filter(u => u.role === 'prestataire');
        this.loading = false;
      },
      error: () => {
        this.error   = 'Impossible de charger les utilisateurs.';
        this.loading = false;
      }
    });
  }

  getInitials(u: User): string {
    return (u.prenom?.charAt(0) || '') + (u.nom?.charAt(0) || '');
  }

  filteredClients(): User[] {
    const q = this.searchClient.toLowerCase();
    return this.clients.filter(u =>
      `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(q)
    );
  }

  filteredPrestataires(): User[] {
    const q = this.searchPrestataire.toLowerCase();
    return this.prestataires.filter(u =>
      `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(q)
    );
  }

  // Pages prestataires
  pagedPrestataires(): User[] {
    const start = this.pagePrestataire * this.pageSizePrestataire;
    return this.filteredPrestataires().slice(start, start + this.pageSizePrestataire);
  }

  totalPagesPrestataire(): number {
    return Math.ceil(this.filteredPrestataires().length / this.pageSizePrestataire);
  }

  prevPagePrestataire(): void {
    if (this.pagePrestataire > 0) this.pagePrestataire--;
  }

  nextPagePrestataire(): void {
    if (this.pagePrestataire < this.totalPagesPrestataire() - 1) this.pagePrestataire++;
  }

  onSearchPrestataire(): void {
    this.pagePrestataire = 0;
  }

  // Pages clients
  pagedClients(): User[] {
    const start = this.pageClient * this.pageSizeClient;
    return this.filteredClients().slice(start, start + this.pageSizeClient);
  }

  totalPagesClient(): number {
    return Math.ceil(this.filteredClients().length / this.pageSizeClient);
  }

  prevPageClient(): void {
    if (this.pageClient > 0) this.pageClient--;
  }

  nextPageClient(): void {
    if (this.pageClient < this.totalPagesClient() - 1) this.pageClient++;
  }

  onSearchClient(): void {
    this.pageClient = 0;
  }
}