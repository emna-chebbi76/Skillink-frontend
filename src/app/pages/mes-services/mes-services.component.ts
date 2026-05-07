import { Component, OnInit } from '@angular/core';
import { ServiceService } from '../../core/services/service.service';
import { Service } from '../../core/models/service.model';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-mes-services',
  templateUrl: './mes-services.component.html',
  styleUrls: ['./mes-services.component.scss']
})
export class MesServicesComponent implements OnInit {

  services: Service[] = [];
  loading = false;

  constructor(
    private serviceService: ServiceService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.charger();
  }

  charger() {
    this.loading = true;
    
    this.serviceService.getMine().subscribe({
      next: (data) => {
        this.services = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement de mes services:', err);
        this.loading = false;
      }
    });
  }

  supprimer(id: number) {
    // Demande confirmation avant suppression
    if (!confirm('Supprimer ce service ?')) return;

    this.serviceService.delete(id).subscribe(() => {
      // Retire le service de la liste localement (sans recharger)
      this.services = this.services.filter(s => s.id !== id);
    });
  }
}