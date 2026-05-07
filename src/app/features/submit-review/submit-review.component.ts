import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
@Component({
  selector: 'app-submit-review',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './submit-review.component.html',
  styleUrls: ['./submit-review.component.scss']
})
export class SubmitReviewComponent {
  @Input() reservationId!: any;
  @Input() prestataireId!: any;
  @Input() serviceName: string = '';
  @Output() reviewSubmitted = new EventEmitter<any>();

  rating: number = 0;
  comment: string = '';
  submitting = false;

  constructor(private http: HttpClient) {}

  submitReview(): void {
    if (this.rating > 0 && this.comment.trim() && !this.submitting) {
      this.submitting = true;
      
      const review = {
        rating: this.rating,
        comment: this.comment,
        reservationId: this.reservationId,
        prestataireId: this.prestataireId,
        date: new Date().toISOString()
      };

      this.http.post(`${environment.apiUrl}/reviews`, review).subscribe({
        next: () => {
          this.reviewSubmitted.emit(review);
          this.rating = 0;
          this.comment = '';
          this.submitting = false;
        },
        error: (err) => {
          console.error('Erreur lors de la soumission de l\'avis', err);
          this.submitting = false;
        }
      });
    }
  }
}
