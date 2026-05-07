import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl  = `${environment.apiUrl}/auth`;
  private usersUrl = `${environment.apiUrl}/users`;
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      this.currentUserSubject.next(JSON.parse(storedUser));
    }
  }

  login(email: string, password: string): Observable<User> {
    return this.http.post<any>(`${this.apiUrl}/login`, { email, password }).pipe(
      map(res => {
        if (!res.token || !res.user) throw new Error('Réponse invalide du serveur');
        return this.setSession(res.token, res.user);
      }),
      catchError(err => throwError(() => new Error(err.error?.error || 'Email ou mot de passe incorrect')))
    );
  }

  private setSession(token: string, user: User): User {
    localStorage.setItem('token', token);
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
    return user;
  }

  register(userData: Partial<User> & { password: string }): Observable<User> {
    return this.http.post<any>(`${this.apiUrl}/register`, userData).pipe(
      map(res => this.setSession(res.token, res.user)),
      catchError(err => throwError(() => new Error(err.error?.error || 'Erreur lors de l\'inscription')))
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  getToken(): string | null { return localStorage.getItem('token'); }
  isLoggedIn(): boolean     { return !!this.getToken(); }
  getCurrentUser(): User | null { return this.currentUserSubject.value; }

  isAdmin():       boolean { return this.getCurrentUser()?.role === 'admin'; }
  isPrestataire(): boolean { return this.getCurrentUser()?.role === 'prestataire'; }
  isClient():      boolean { return this.getCurrentUser()?.role === 'client'; }

  updateUser(userData: Partial<User>): Observable<User> {
    const current = this.getCurrentUser();
    if (!current) return throwError(() => new Error('Utilisateur non connecté'));

    const updatedUser: User = { ...current, ...userData };

    return this.http.patch<User>(`${this.usersUrl}/${current.id}`, userData).pipe(
      tap(saved => this.setSession(this.getToken() || 'mock-token', { ...updatedUser, ...saved })),
      map(saved => ({ ...updatedUser, ...saved })),
      catchError(() => {
        this.setSession(this.getToken() || 'mock-token', updatedUser);
        return of(updatedUser);
      })
    );
  }

  deleteAccount(): Observable<void> {
    const current = this.getCurrentUser();
    if (!current) return throwError(() => new Error('Utilisateur non connecté'));

    return this.http.delete<void>(`${this.usersUrl}/${current.id}`).pipe(
      tap(() => this.logout()),
      catchError(() => {
        this.logout();
        return of(void 0);
      })
    );
  }
}