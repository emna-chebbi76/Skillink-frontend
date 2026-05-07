import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Service } from '../models/service.model';

@Injectable({ providedIn: 'root' })
export class ServiceService {
  private apiUrl = `${environment.apiUrl}/services`;

  private servicesSubject = new BehaviorSubject<Service[]>([]);
  public services$ = this.servicesSubject.asObservable();

  constructor(private http: HttpClient) {
    this.refreshServices();
  }

  public refreshServices(): void {
    this.http.get<Service[]>(this.apiUrl).pipe(
      catchError(err => {
        console.error('Erreur de chargement des services', err);
        return of([]);
      })
    ).subscribe(services => {
      this.servicesSubject.next(services);
    });
  }

  getAll(): Observable<Service[]> {
    return this.services$;
  }

  getById(id: number): Observable<Service | null> {
    return this.http.get<Service>(`${this.apiUrl}/${id}`).pipe(
      catchError(() => of(null))
    );
  }

  getMine(): Observable<Service[]> {
    return this.http.get<Service[]>(`${this.apiUrl}/mine`).pipe(
      catchError(() => of([]))
    );
  }

  create(service: Partial<Service>): Observable<Service> {
    return this.http.post<Service>(this.apiUrl, service).pipe(
      tap(() => this.refreshServices())
    );
  }

  update(id: number, service: Partial<Service>): Observable<Service> {
    return this.http.patch<Service>(`${this.apiUrl}/${id}`, service).pipe(
      tap(() => this.refreshServices())
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.refreshServices())
    );
  }

  search(filters: any): Observable<Service[]> {
    return this.services$.pipe(
      map(services => {
        return services.filter(s => {
          if (filters.categorie && s.categorie !== filters.categorie) return false;
          if (filters.ville && s.ville !== filters.ville) return false;
          return true;
        });
      })
    );
  }
}