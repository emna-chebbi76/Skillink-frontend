import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface User {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  role: 'admin' | 'prestataire' | 'client';
  avatar?: string | null;
  telephone?: string;
  bio?: string;
}

export interface Service {
  id: number;
  titre: string;
  description: string;
  prix: number;
  unite: string;
  categorie: string;
  ville: string;
  prestataireId: number;
  noteMoyenne: number;
  nbAvis: number;
  disponibilite: string;
  image: string;
}

export interface Category {
  id?: number;
  name: string;
  description?: string;
  icon?: string;
}

import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getUsers():    Observable<User[]>    { return this.http.get<User[]>(`${this.base}/users`); }
  getServices(): Observable<Service[]> { return this.http.get<Service[]>(`${this.base}/services`); }

  getCategories():               Observable<Category[]> { return this.http.get<Category[]>(`${this.base}/categories`); }
  createCategory(cat: Category): Observable<Category>   { return this.http.post<Category>(`${this.base}/categories`, cat); }
  deleteCategory(id: number):    Observable<void>       { return this.http.delete<void>(`${this.base}/categories/${id}`); }

  updateUserRole(userId: number | string, role: 'prestataire' | 'client'): Observable<User> {
    return this.http.patch<User>(`${this.base}/users/${userId}`, { role });
  }
}