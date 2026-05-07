import { Component, OnInit } from '@angular/core';
import { AdminService, User } from '../services/admin.service';

@Component({
  selector: 'app-admin-roles',
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.scss']
})
export class AdminRolesComponent implements OnInit {

  users:    User[] = [];
  loading   = true;
  error     = '';
  success   = '';
  search    = '';
  updating: Set<any> = new Set();

  // ── Modal confirmation ──
  showConfirm    = false;
  confirmUser:   User | null = null;
  confirmAction: 'promouvoir' | 'retrograder' | null = null;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.error   = '';
    this.adminService.getUsers().subscribe({
      next: (users) => {
        this.users   = users.filter(u => u.role !== 'admin');
        this.loading = false;
      },
      error: () => {
        this.error   = 'Impossible de charger les utilisateurs.';
        this.loading = false;
      }
    });
  }

  filtered(): User[] {
    const q = this.search.toLowerCase();
    return this.users.filter(u =>
      `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(q)
    );
  }

  openConfirm(user: User, action: 'promouvoir' | 'retrograder'): void {
    this.confirmUser   = user;
    this.confirmAction = action;
    this.showConfirm   = true;
  }

  closeConfirm(): void {
    this.showConfirm   = false;
    this.confirmUser   = null;
    this.confirmAction = null;
  }

  confirmer(): void {
    if (!this.confirmUser || !this.confirmAction) return;
    const user   = this.confirmUser;
    const action = this.confirmAction;
    this.closeConfirm();

    const newRole = action === 'promouvoir' ? 'prestataire' : 'client';
    this.updating.add(user.id);
    this.success = '';
    this.error   = '';

    this.adminService.updateUserRole(user.id, newRole).subscribe({
      next: () => {
        const idx = this.users.findIndex(u => u.id === user.id);
        if (idx !== -1) this.users[idx] = { ...this.users[idx], role: newRole };
        this.updating.delete(user.id);
        this.success = action === 'promouvoir'
          ? `${user.prenom} ${user.nom} est maintenant prestataire.`
          : `${user.prenom} ${user.nom} est maintenant client.`;
        setTimeout(() => this.success = '', 4000);
      },
      error: () => {
        this.error = 'Erreur lors de la mise à jour du rôle.';
        this.updating.delete(user.id);
      }
    });
  }

  getInitials(u: User): string {
    return (u.prenom?.charAt(0) || '') + (u.nom?.charAt(0) || '');
  }

  isUpdating(id: any): boolean { return this.updating.has(id); }
}