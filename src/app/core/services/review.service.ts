import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface Review {
  id?: string;
  prestataireId: string;
  clientId: string;
  rating: number;
  comment: string;
  date: string;
  clientName?: string;
  prestataireNom?: string;
  serviceName?: string;
}

export interface ReviewStats {
  reviews: Review[];
  moyenne: number | null;
  total: number;
  distribution: { star: number; count: number }[];
}

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private api = `${environment.apiUrl}/reviews`;

  constructor(private http: HttpClient) {}

  getReviewsPrestataire(prestataireId: string): Observable<ReviewStats> {
    return this.http.get<Review[]>(`${this.api}?prestataireId=${prestataireId}`).pipe(
      map(reviews => {
        const moyenne = reviews.length
          ? Math.round(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length * 10) / 10
          : null;

        const distribution = [5, 4, 3, 2, 1].map(star => ({
          star,
          count: reviews.filter(r => r.rating === star).length
        }));

        return { reviews, moyenne, total: reviews.length, distribution };
      })
    );
  }

  getReviewsClient(clientId: string): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.api}?clientId=${clientId}`);
  }

  getAllReviews(): Observable<Review[]> {
    return this.http.get<Review[]>(this.api);
  }

  submitReview(payload: Omit<Review, 'id' | 'date'>): Observable<Review> {
    return this.http.post<Review>(this.api, payload);
  }

  deleteReview(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }

  calcMoyenne(reviews: Review[]): number {
    if (!reviews.length) return 0;
    return Math.round(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length * 10) / 10;
  }
}