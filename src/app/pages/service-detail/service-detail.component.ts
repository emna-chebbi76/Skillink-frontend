import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ServiceService } from '../../core/services/service.service';
import { BookingService } from '../../core/services/booking.service';
import { Service } from '../../core/models/service.model';
import { Review } from '../../core/models/Review.model';
import { AuthService } from '../../core/services/auth.service';
import { MessageService } from '../../core/services/message.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-service-detail',
  templateUrl: './service-detail.component.html',
  styleUrls: ['./service-detail.component.scss']
})
export class ServiceDetailComponent implements OnInit {
  private readonly API = environment.apiUrl;
  service: Service | null = null;
  reviews: Review[] = [];
  loading: boolean = false;
  showBookingForm: boolean = false;
  showSuccessModal: boolean = false;
  bookingDate: string = '';
  bookingTime: string = '10:00';
  nbPersonnes: number = 1;
  selectedDate: Date = new Date();
  selectedTime: string = '';
  duree: number = 2;
  averageRating: number = 0;
reviewCount: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private serviceService: ServiceService,
    private bookingService: BookingService,
    private messageService: MessageService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loading = true;
      this.serviceService.getById(+id).subscribe(s => {
        this.service = s;
        if (s && s.prestataireId) {
          this.loadReviews(s.prestataireId);
        }
        this.loading = false;
      });
    }
  }

loadReviews(prestataireId: number): void {
  this.http.get<Review[]>(`${this.API}/reviews?prestataireId=${prestataireId}`).subscribe({
    next: (reviews) => {
      this.reviews = reviews.slice(0, 10);
      // Calculer la note moyenne depuis les vrais avis
      if (reviews.length > 0) {
        const total = reviews.reduce((sum, r) => sum + (r.rating || 0), 0);
        this.averageRating = Math.round((total / reviews.length) * 10) / 10;
        this.reviewCount = reviews.length;
      } else {
        this.averageRating = 0;
        this.reviewCount = 0;
      }
    },
    error: () => {
      this.reviews = [];
      this.averageRating = 0;
      this.reviewCount = 0;
    }
  });
}

  getTotal(): number {
    if (!this.service) return 0;
    return this.service.prix;
  }

  contactProvider(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    if (!this.service) return;

    let providerName = 'Prestataire';
    let providerId = this.service.prestataireId;

    if (this.service.prestataire) {
      providerName = `${this.service.prestataire.prenom} ${this.service.prestataire.nom}`;
      providerId = this.service.prestataire.id;
    }

    if (providerId) {
      this.router.navigate(['/messages'], {
        queryParams: {
          providerId: providerId,
          providerName: providerName
        }
      });
    }
  }

  bookService(): void {
    if (!this.authService.isLoggedIn() || !this.currentUser) {
      this.router.navigate(['/login']);
      return;
    }
    const booking = {
      serviceId: this.service?.id,
      prestataireId: this.service?.prestataireId,
      date: this.bookingDate ? new Date(this.bookingDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      time: this.bookingTime,
      nbPersonnes: 1,
      total: this.getTotal()
    };
    this.bookingService.create(booking).subscribe(() => {
      // ✅ CORRECTION : addBookingNotification attend 1 seul objet
      this.messageService.addBookingNotification({
        userId: this.service?.prestataireId,
        text: `Nouvelle réservation pour "${this.service?.titre}" de la part de ${this.currentUser?.prenom} ${this.currentUser?.nom}`,
        type: 'info'
      });

      this.showBookingForm = false;
      this.showSuccessModal = true;
    });
  }

  get currentUser() {
    return this.authService.getCurrentUser();
  }

  closeSuccessModal(): void {
    this.showSuccessModal = false;
    this.router.navigate(['/reservations']);
  }

  getAvailabilityClass(): string {
    if (!this.service) return 'avail-gray';
    switch (this.service.disponibilite) {
      case 'maintenant': return 'avail-green';
      case 'semaine':    return 'avail-blue';
      case 'weekend':    return 'avail-amber';
      default:           return 'avail-gray';
    }
  }

  getAvailabilityText(): string {
    if (!this.service) return 'Indisponible';
    switch (this.service.disponibilite) {
      case 'maintenant': return 'Disponible maintenant';
      case 'semaine':    return 'Disponible cette semaine';
      case 'weekend':    return 'Disponible ce weekend';
      default:           return 'Indisponible';
    }
  }
}