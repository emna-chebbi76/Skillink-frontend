import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Booking } from '../models/booking.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class BookingService {

  private readonly API = `${environment.apiUrl}/bookings`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Booking[]> {
    return this.http.get<Booking[]>(this.API);
  }

  getMine(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.API}/mine`);
  }

  getForProvider(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.API}/provider`);
  }

  create(bookingData: Partial<Booking>): Observable<Booking> {
    return this.http.post<Booking>(this.API, bookingData);
  }

  update(id: number, data: Partial<Booking>): Observable<Booking> {
    return this.http.patch<Booking>(`${this.API}/${id}`, data);
  }

  cancel(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`);
  }
}