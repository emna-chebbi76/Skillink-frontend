import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../core/services/booking.service';
import { AuthService } from '../../core/services/auth.service';
import { Booking } from '../../core/models/booking.model';
import { switchMap, map } from 'rxjs';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-reservations',
  templateUrl: './reservations.component.html',
  styleUrls: ['./reservations.component.scss']
})
export class ReservationsComponent implements OnInit {
  reservations: Booking[] = [];
  loading = true;

  currentPage      = 0;
  pageSize         = 10;
  pageSizeOptions  = [5, 10, 25, 100];

  showEditModal       = false;
  showCancelModal     = false;
  selectedBooking: Booking | null = null;
  bookingToCancelId: number | null = null;
  editData = { date: '', time: '', nbPersonnes: 1 };

  private readonly API = environment.apiUrl;

  constructor(
    private bookingService: BookingService,
    private authService:    AuthService,
    private http:           HttpClient
  ) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.loading = true;
    const user = this.authService.getCurrentUser();
    if (!user) { this.loading = false; return; }

    this.http.get<any[]>(`${this.API}/services`).pipe(
      switchMap(services =>
        this.http.get<any[]>(`${this.API}/bookings`).pipe(
          map(bookings => {
            const uid = String(user.id);

            if (user.role === 'client') {
              return bookings
                .filter(b => String(b.clientId) === uid)
                .map(b => ({
                  ...b,
                  date:        new Date(b.date),
                  hasReviewed: b.hasReviewed ?? false,
                  service:     services.find(s => Number(s.id) === Number(b.serviceId)) || null
                }));
            }

            const myServiceIds = services
              .filter(s => String(s.prestataireId) === uid)
              .map(s => Number(s.id));

            return bookings
              .filter(b => myServiceIds.includes(Number(b.serviceId)))
              .map(b => ({
                ...b,
                date:        new Date(b.date),
                hasReviewed: b.hasReviewed ?? false,
                service:     services.find(s => Number(s.id) === Number(b.serviceId)) || null
              }));
          })
        )
      )
    ).subscribe({
      next: data => {
        this.reservations = data.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        this.loading = false;
      },
      error: () => {
        this.reservations = [];
        this.loading = false;
      }
    });
  }

  get totalPages(): number {
    return Math.ceil(this.reservations.length / this.pageSize);
  }

  get paginatedReservations(): Booking[] {
    const start = this.currentPage * this.pageSize;
    return this.reservations.slice(start, start + this.pageSize);
  }

  onPageChange(newPage: number): void {
    this.currentPage = newPage;
  }

  onPageSizeChange(event: Event): void {
    this.pageSize    = Number((event.target as HTMLSelectElement).value);
    this.currentPage = 0;
  }

  annuler(id: number): void {
    this.bookingToCancelId = id;
    this.showCancelModal   = true;
  }

  confirmCancel(): void {
    if (!this.bookingToCancelId) return;
    this.bookingService.cancel(this.bookingToCancelId).subscribe(() => {
      this.reservations      = this.reservations.filter(r => Number(r.id) !== Number(this.bookingToCancelId));
      this.closeCancelModal();
    });
  }

  closeCancelModal(): void {
    this.showCancelModal   = false;
    this.bookingToCancelId = null;
  }

  modifier(res: Booking): void {
    this.selectedBooking = res;
    const dateObj        = new Date(res.date);
    this.editData = {
      date:        dateObj.toISOString().split('T')[0],
      time:        res.time        || '10:00',
      nbPersonnes: res.nbPersonnes || 1
    };
    this.showEditModal = true;
  }

  closeModal(): void {
    this.showEditModal   = false;
    this.selectedBooking = null;
  }

  confirmUpdate(): void {
    if (!this.selectedBooking) return;

    const updatedData = {
      date:        new Date(this.editData.date),
      time:        this.editData.time,
      nbPersonnes: this.editData.nbPersonnes,
      total:       this.selectedBooking.service?.prix || 0,
      status:      'En attente' as const
    };

    this.bookingService.update(this.selectedBooking.id, updatedData).subscribe(() => {
      if (this.selectedBooking) {
        Object.assign(this.selectedBooking, updatedData);
      }
      this.closeModal();
    });
  }

  onReviewSubmitted(reservation: Booking): void {
    reservation.hasReviewed = true;
    this.loadReservations();
  }
}