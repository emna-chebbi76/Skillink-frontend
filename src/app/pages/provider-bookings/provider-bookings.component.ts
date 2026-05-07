import { Component, OnInit } from '@angular/core';
import { BookingService } from '../../core/services/booking.service';
import { Booking } from '../../core/models/booking.model';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';

@Component({
  selector: 'app-provider-bookings',
  templateUrl: './provider-bookings.component.html',
  styleUrls: ['./provider-bookings.component.scss']
})
export class ProviderBookingsComponent implements OnInit {
  currentUser: User | null = null;
  bookings: Booking[] = [];
  filteredBookings: Booking[] = [];
  loading = false;
  
  // Pagination
  currentPage = 0; // Changé à 0 pour matcher le style Material
  itemsPerPage = 10;
  pageSizeOptions = [5, 10, 25, 100];
  totalPages = 1;
  paginatedBookings: Booking[] = [];

  // Filtres
  statusFilter: string = 'Tous';

  get pendingBookingsCount(): number {
    return this.bookings.filter(b => b.status === 'En attente').length;
  }

  constructor(
    private bookingService: BookingService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadBookings();
  }

  loadBookings(): void {
    this.loading = true;
    this.bookingService.getForProvider().subscribe({
      next: (data) => {
        this.bookings = data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    if (this.statusFilter === 'Tous') {
      this.filteredBookings = this.bookings;
    } else {
      this.filteredBookings = this.bookings.filter(b => b.status === this.statusFilter);
    }
    
    this.currentPage = 0;
    this.calculatePagination();
  }

  calculatePagination(): void {
    this.totalPages = Math.ceil(this.filteredBookings.length / this.itemsPerPage);
    if (this.totalPages === 0) this.totalPages = 1;
    this.updatePaginatedList();
  }

  updatePaginatedList(): void {
    const startIndex = this.currentPage * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedBookings = this.filteredBookings.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.updatePaginatedList();
    }
  }

  onPageSizeChange(event: Event): void {
    const newSize = Number((event.target as HTMLSelectElement).value);
    this.itemsPerPage = newSize;
    this.currentPage = 0; // Reset to first page
    this.calculatePagination();
  }

  updateStatus(id: number, status: 'Confirmé' | 'Annulé' | 'En attente'): void {
    this.bookingService.update(id, { status: status as any }).subscribe(() => {
      // Mettre à jour localement avec conversion numérique pour la sécurité
      const index = this.bookings.findIndex(b => Number(b.id) === Number(id));
      if (index !== -1) {
        this.bookings[index].status = status as any;
        this.applyFilters();
      }
    });
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'Confirmé': return 'badge-success';
      case 'Annulé': return 'badge-danger';
      case 'En attente': return 'badge-warning';
      case 'Terminé': return 'badge-info';
      default: return '';
    }
  }
}
