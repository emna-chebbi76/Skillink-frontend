import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';
import { environment } from '../../../environments/environment';

interface Prestataire {
  id: string;
  prenom: string;
  nom: string;
  bio: string;
  avatar: string | null;
  role: string;
  telephone: string;
}

interface Review {
  id?: string;
  prestataireId: string;
  clientId: string | number;
  rating: number;
  comment: string;
  date: string;
  clientName?: string;
  prestataireNom?: string;
  serviceName?: string;
  providerName?: string;
}

@Component({
  selector: 'app-mes-avis',
  templateUrl: './mes-avis.component.html',
  styleUrls: ['./mes-avis.component.scss']
})
export class MesAvisComponent implements OnInit {
  currentUser: User | null = null;
  prestataires: Prestataire[] = [];
  reviews: Review[] = [];
  myReviews: Review[] = [];
  loading = true;

  pageSize    = 6;
  currentPage = 0;
  totalPages  = 0;

  userRatings:  { [key: string]: number } = {};
  userComments: { [key: string]: string } = {};
  hoveredStar:  { [key: string]: number } = {};
  submitted:    { [key: string]: boolean } = {};

  activeTab: 'prestataires' | 'mes-avis' = 'prestataires';

  private readonly API = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  ngOnInit(): void {
    this.loadPrestataires();
    this.loadReviews();
  }

  loadPrestataires(): void {
    this.http.get<any[]>(`${this.API}/users`).subscribe({
      next: (users) => {
        this.prestataires = users.filter(u => u.role && u.role.toLowerCase() === 'prestataire');
        this.totalPages   = Math.ceil(this.prestataires.length / this.pageSize);
        this.loading      = false;
      },
      error: () => { this.loading = false; }
    });
  }

  loadReviews(): void {
    this.http.get<Review[]>(`${this.API}/reviews`).subscribe({
      next: (reviews) => {
        this.reviews = reviews;
        if (this.currentUser) {
          // Pour un prestataire: affiche les avis qu'il a reçus
          if (this.currentUser.role && this.currentUser.role.toLowerCase() === 'prestataire') {
            this.myReviews = reviews.filter(
              r => String(r.prestataireId) === String(this.currentUser!.id)
            );
          }
          // Pour un client: affiche les avis qu'il a soumis
          else if (this.currentUser.role && this.currentUser.role.toLowerCase() === 'client') {
            this.myReviews = reviews.filter(
              r => String(r.clientId) === String(this.currentUser!.id)
            );
          }
        }
      },
      error: () => {
        this.reviews   = [];
        this.myReviews = [];
      }
    });
  }

  get paginatedPrestataires(): Prestataire[] {
    const start = this.currentPage * this.pageSize;
    return this.prestataires.slice(start, start + this.pageSize);
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages - 1) this.currentPage++;
  }

  prevPage(): void {
    if (this.currentPage > 0) this.currentPage--;
  }

  setRating(prestataireId: string, rating: number): void {
    this.userRatings[prestataireId] = rating;
  }

  setHover(prestataireId: string, star: number): void {
    this.hoveredStar[prestataireId] = star;
  }

  clearHover(prestataireId: string): void {
    this.hoveredStar[prestataireId] = 0;
  }

  isStarActive(prestataireId: string, star: number): boolean {
    const hovered = this.hoveredStar[prestataireId] || 0;
    const rated   = this.userRatings[prestataireId]  || 0;
    return star <= (hovered || rated);
  }

  getStarArray(rating: number): number[] {
    return Array(Math.round(rating)).fill(0).map((_, i) => i + 1);
  }

  getEmptyStarArray(rating: number): number[] {
    return Array(5 - Math.round(rating)).fill(0).map((_, i) => i + 1);
  }

  hasAlreadyReviewed(prestataireId: string): boolean {
    if (!this.currentUser) return false;
    return this.reviews.some(
      r => String(r.prestataireId) === String(prestataireId) &&
           String(r.clientId)      === String(this.currentUser!.id)
    );
  }

  getAverageRating(prestataireId: string): number {
    const rev = this.reviews.filter(r => String(r.prestataireId) === String(prestataireId));
    if (!rev.length) return 0;
    return Math.round((rev.reduce((a, r) => a + r.rating, 0) / rev.length) * 10) / 10;
  }

  getReviewCount(prestataireId: string): number {
    return this.reviews.filter(r => String(r.prestataireId) === String(prestataireId)).length;
  }

  getInitials(p: Prestataire): string {
    return (p.prenom?.charAt(0) || '') + (p.nom?.charAt(0) || '');
  }

  submitReview(prestataireId: string, prestataireName: string): void {
    const rating  = this.userRatings[prestataireId];
    const comment = this.userComments[prestataireId] || '';

    if (!rating) { alert('Veuillez sélectionner une note'); return; }
    if (!this.currentUser) { alert('Vous devez être connecté'); return; }

    const review: Review = {
      prestataireId,
      clientId:       String(this.currentUser.id ?? ''),
      rating,
      comment,
      date:           new Date().toISOString(),
      clientName:     `${this.currentUser.prenom} ${this.currentUser.nom}`,
      prestataireNom: prestataireName
    };

    this.http.post(`${this.API}/reviews`, review).subscribe({
      next: () => {
        this.submitted[prestataireId]    = true;
        this.userRatings[prestataireId]  = 0;
        this.userComments[prestataireId] = '';
        this.loadReviews();
      },
      error: () => alert('Erreur lors de la soumission de l\'avis')
    });
  }

  deleteReview(id: string | undefined): void {
    if (!id) return;
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet avis ?')) return;
    this.http.delete(`${this.API}/reviews/${id}`).subscribe({
      next: () => {
        this.myReviews = this.myReviews.filter(r => r.id !== id);
        this.reviews   = this.reviews.filter(r => r.id !== id);
      }
    });
  }
}