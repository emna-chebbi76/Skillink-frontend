import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { ServiceService } from '../../core/services/service.service';
import { Service } from '../../core/models/service.model';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AdminService } from '../../admin/services/admin.service';
import { HttpClient } from '@angular/common/http';
import * as L from 'leaflet';
import { Subscription } from 'rxjs';
import { environment } from '../../../environments/environment';

interface Category {
  nom: string;
  emoji: string;
  active: boolean;
  count: number;
}

@Component({
  selector: 'app-explorer',
  templateUrl: './explorer.component.html',
  styleUrls: ['./explorer.component.scss']
})
export class ExplorerComponent implements OnInit, AfterViewInit, OnDestroy {
  services: Service[] = [];
  filteredServices: Service[] = [];
  sidebarOpen: boolean = true;
  private servicesSubscription: Subscription | null = null;

  // Map properties
  private map!: L.Map;
  private markersLayer = new L.LayerGroup();
  private userLocation: [number, number] = [36.8065, 10.1815];

  // Categories chargées depuis db.json
  categories: Category[] = [];

  // Icon map pour les catégories
  private iconMap: Record<string, string> = {
    'fas fa-wrench':              'fa-solid fa-wrench',
    'fas fa-chalkboard-teacher':  'fa-solid fa-chalkboard-teacher',
    'fas fa-utensils':            'fa-solid fa-utensils',
    'fas fa-leaf':                'fa-solid fa-leaf',
    'fas fa-spa':                 'fa-solid fa-spa',
    'fas fa-broom':               'fa-solid fa-broom',
    'fas fa-laptop':              'fa-solid fa-laptop',
    'fas fa-car':                 'fa-solid fa-car',
    'fas fa-paint-roller':        'fa-solid fa-paint-roller',
    'fas fa-bolt':                'fa-solid fa-bolt',
    'fas fa-camera':              'fa-solid fa-camera',
    'fas fa-music':               'fa-solid fa-music',
    'fas fa-dog':                 'fa-solid fa-dog',
    'fas fa-heartbeat':           'fa-solid fa-heartbeat',
    'fas fa-truck':               'fa-solid fa-truck',
    'fas fa-tag':                 'fa-solid fa-tag'
  };

  // Filters
  searchTerm: string = '';
  selectedCity: string = 'Toutes les villes';
  cities: string[] = ['Toutes les villes', 'Tunis', 'Sousse', 'La Marsa', 'Ariana', 'Sfax', 'Bizerte', 'Hammamet'];
  cityCoords: { [key: string]: [number, number] } = {
    'Tunis':    [36.8065, 10.1815],
    'Sousse':   [35.8256, 10.6369],
    'La Marsa': [36.8781, 10.3312],
    'Ariana':   [36.8665, 10.1647],
    'Sfax':     [34.7406, 10.7603],
    'Bizerte':  [37.2744, 9.8739],
    'Hammamet': [36.3937, 10.6051]
  };
  distanceKm: number = 15;
  maxDistance: number = 50;
  minRating: number = 0;
  selectedPrice: number = 500;
  maxPrice: number = 1000;
  disponibilite: string = '';
  sortOption: string = 'recents';

  private readonly API = environment.apiUrl;

  constructor(
    private serviceService: ServiceService,
    private router: Router,
    private authService: AuthService,
    private adminService: AdminService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.serviceService.refreshServices();
    this.loadServices();
  }

  ngOnDestroy(): void {
    if (this.servicesSubscription) {
      this.servicesSubscription.unsubscribe();
    }
  }

  loadCategories(): void {
    this.adminService.getCategories().subscribe({
      next: (cats) => {
        this.categories = cats.map(c => ({
          nom:    c.name,
          emoji:  this.iconMap[c.icon || 'fas fa-tag'] || 'fa-solid fa-tag',
          active: false,
          count:  0
        }));
        this.calculateCategoryCounts();
      },
      error: () => {
        this.categories = [];
      }
    });
  }

  contactProvider(event: Event, service: Service): void {
    event.stopPropagation();
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    if (service.prestataire) {
      this.router.navigate(['/messages'], {
        queryParams: {
          providerId:   service.prestataire.id,
          providerName: `${service.prestataire.prenom} ${service.prestataire.nom}`
        }
      });
    }
  }

  ngAfterViewInit(): void {
    this.initMap();
  }

  private initMap(): void {
    this.map = L.map('map', { center: this.userLocation, zoom: 13 });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    this.markersLayer.addTo(this.map);

    const userIcon = L.divIcon({
      className: 'user-location-marker',
      html: '<div class="user-pin"></div>',
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });

    L.marker(this.userLocation, { icon: userIcon })
      .addTo(this.map)
      .bindPopup('Vous êtes ici');

    this.updateMarkers();
  }

  private updateMarkers(): void {
    if (!this.map) return;
    this.markersLayer.clearLayers();

    this.filteredServices.forEach(service => {
      if (service.lat && service.lng) {
        const marker = L.marker([service.lat, service.lng], {
          icon: L.divIcon({
            className: 'service-marker',
            html: `<div class="map-pin pin-blue" style="width:34px; height:34px; font-size:11px; display:flex; align-items:center; justify-content:center; background:#2563EB; color:white; border-radius:50%; border:3px solid white; box-shadow:0 4px 10px rgba(0,0,0,0.2); font-weight:700;">${this.getInitials(service.prestataire.prenom || '', service.prestataire.nom || '')}</div>`,
            iconSize: [34, 34],
            iconAnchor: [17, 34]
          })
        });

        marker.bindPopup(`
          <div style="padding: 5px;">
            <strong style="display:block; margin-bottom:5px;">${service.titre}</strong>
            <span style="color:#666; font-size:12px;">${service.prix} DT / ${service.unite}</span>
            <br>
            <a href="/service/${service.id}" style="color:#2563EB; font-weight:600; text-decoration:none; font-size:12px; margin-top:5px; display:inline-block;">Voir les détails</a>
          </div>
        `);

        this.markersLayer.addLayer(marker);
      }
    });
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
    setTimeout(() => { if (this.map) this.map.invalidateSize(); }, 300);
  }

  loadServices(): void {
    this.servicesSubscription = this.serviceService.getAll().subscribe(data => {
      this.services = data;
      this.calculateCategoryCounts();
      this.loadServicesWithReviews();
      this.applyFilters();
    });
  }

  loadServicesWithReviews(): void {
    this.http.get<any[]>(`${this.API}/reviews`).subscribe(allReviews => {
      this.services.forEach(s => {
        const reviews = allReviews.filter(r =>
          String(r.prestataireId) === String(s.prestataireId)
        );
        (s as any).reviewCount = reviews.length;
        (s as any).averageRating = reviews.length > 0
          ? Math.round(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length * 10) / 10
          : 0;
      });
    });
  }

  private calculateCategoryCounts(): void {
    this.categories.forEach(cat => {
      cat.count = this.services.filter(s =>
        s.categorie?.trim().toLowerCase() === cat.nom.trim().toLowerCase()
      ).length;
    });
  }

  applyFilters(): void {
    if (this.selectedCity !== 'Toutes les villes' && this.cityCoords[this.selectedCity]) {
      this.userLocation = this.cityCoords[this.selectedCity];
      if (this.map) this.map.setView(this.userLocation, 12);
    }

    this.filteredServices = this.services.filter(service => {
      if (service.lat && service.lng) {
        (service as any).distance = this.calculateDistance(
          this.userLocation[0], this.userLocation[1],
          service.lat, service.lng
        );
      } else {
        (service as any).distance = 0;
      }

      if (this.searchTerm) {
        const term = this.searchTerm.toLowerCase();
        if (!service.titre?.toLowerCase().includes(term) &&
            !service.description?.toLowerCase().includes(term)) return false;
      }

      if (this.selectedCity !== 'Toutes les villes') {
        if (service.ville !== this.selectedCity && (service as any).distance > this.distanceKm) return false;
      }

      const activeCategories = this.categories.filter(c => c.active).map(c => c.nom.trim().toLowerCase());
      if (activeCategories.length > 0) {
        if (!activeCategories.includes(service.categorie?.trim().toLowerCase())) return false;
      }

      if (this.selectedCity !== 'Toutes les villes' && (service as any).distance > this.distanceKm) return false;
      if (service.noteMoyenne && service.noteMoyenne < this.minRating) return false;
      if (service.prix && service.prix > this.selectedPrice) return false;
      if (this.disponibilite && service.disponibilite !== this.disponibilite) return false;

      return true;
    });

    this.sortServices();
    this.updateMarkers();
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)) * 10) / 10;
  }

  sortServices(): void {
    if (!this.filteredServices || this.filteredServices.length <= 1) return;
    const sorted = [...this.filteredServices];
    switch (this.sortOption) {
      case 'recents':        sorted.sort((a, b) => (b.id || 0) - (a.id || 0)); break;
      case 'proche':         sorted.sort((a, b) => ((a as any).distance || 0) - ((b as any).distance || 0)); break;
      case 'notes':          sorted.sort((a, b) => (b.noteMoyenne || 0) - (a.noteMoyenne || 0)); break;
      case 'prix_croissant': sorted.sort((a, b) => (a.prix || 0) - (b.prix || 0)); break;
      case 'prix_decroissant': sorted.sort((a, b) => (b.prix || 0) - (a.prix || 0)); break;
    }
    this.filteredServices = sorted;
  }

  toggleCategory(cat: Category): void { cat.active = !cat.active; this.applyFilters(); }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedCity = 'Toutes les villes';
    this.distanceKm = 15;
    this.minRating = 0;
    this.selectedPrice = 500;
    this.disponibilite = '';
    this.sortOption = 'recents';
    this.categories.forEach(cat => cat.active = false);
    this.applyFilters();
  }

  getAvailabilityClass(service: Service): string {
    switch(service.disponibilite) {
      case 'maintenant': return 'avail-green';
      case 'semaine':    return 'avail-blue';
      case 'weekend':    return 'avail-amber';
      default:           return 'avail-gray';
    }
  }

  getAvailabilityText(service: Service): string {
    switch(service.disponibilite) {
      case 'maintenant': return '✓ Maintenant';
      case 'semaine':    return 'Cette semaine';
      case 'weekend':    return 'Ce weekend';
      default:           return 'Indisponible';
    }
  }

  getAvatarColor(name?: string): string {
    const colors = ['#E8F5E9', '#C8E6C9', '#A5D6A7', '#81C784', '#66BB6A'];
    return colors[((name || '').charCodeAt(0) || 0) % colors.length];
  }

  getInitials(firstName: string, lastName: string): string {
    return ((firstName || '').charAt(0).toUpperCase() + (lastName || '').charAt(0).toUpperCase()) || 'SL';
  }

  isNewService(service: Service): boolean {
    if (!service.id) return false;
    return (Date.now() - service.id) < 24 * 60 * 60 * 1000;
  }

  getServiceDistance(service: Service): string { return ((service as any).distance || 0).toString(); }
  getServiceTags(service: Service): string[]   { return (service as any).tags || []; }

  setMinRating(rating: number): void    { this.minRating = rating; this.applyFilters(); }
  setDisponibilite(value: string): void {
    this.disponibilite = this.disponibilite === value ? '' : value;
    this.applyFilters();
  }

  getMapPinTop(index: number):  string { return (20 + index * 15) + '%'; }
  getMapPinLeft(index: number): string { return (25 + index * 20) + '%'; }
  getActiveCategories(): any[]          { return this.categories.filter(c => c.active); }

  getCategoryIcon(categoryName: string): string {
    const icons: { [key: string]: string } = {
      'Réparation':        'fa-solid fa-screwdriver-wrench',
      'Cours':             'fa-solid fa-graduation-cap',
      'Cuisine':           'fa-solid fa-utensils',
      'Jardinage':         'fa-solid fa-seedling',
      'Bien-être':         'fa-solid fa-spa',
      'Nettoyage':         'fa-solid fa-broom',
      'Informatique':      'fa-solid fa-laptop-code',
      'Coiffure':          'fa-solid fa-scissors',
      'Transport':         'fa-solid fa-car',
      'Événementiel':      'fa-solid fa-champagne-glasses',
      'Déménagement':      'fa-solid fa-truck-moving',
      'Photographie':      'fa-solid fa-camera',
      'Santé':             'fa-solid fa-heart-pulse',
      'Bricolage':         'fa-solid fa-hammer',
      'Musique':           'fa-solid fa-music',
      'dressage de chien': 'fa-solid fa-dog',
    };
    return icons[categoryName] ?? 'fa-solid fa-tag';
  }
}