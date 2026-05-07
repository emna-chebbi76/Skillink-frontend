import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ServiceService } from '../../core/services/service.service';
import { AuthService } from '../../core/services/auth.service';
import { AdminService } from '../../admin/services/admin.service'; // ← ajouté

@Component({
  selector: 'app-service-form',
  templateUrl: './service-form.component.html',
  styleUrls: ['./service-form.component.scss']
})
export class ServiceFormComponent implements OnInit {

  form: FormGroup;
  modeEdit = false;
  serviceId: number | null = null;
  loading = false;

  // ← remplace la liste statique
  categories: string[] = [];

  constructor(
    private fb: FormBuilder,
    private serviceService: ServiceService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private adminService: AdminService // ← ajouté
  ) {
    this.form = this.fb.group({
      titre:        ['', [Validators.required, Validators.minLength(5)]],
      categorie:    ['', Validators.required],
      description:  ['', [Validators.required, Validators.minLength(20)]],
      prix:         ['', [Validators.required, Validators.min(1)]],
      unite:        ['heure', Validators.required],
      ville:        ['', Validators.required],
      disponibilite:['maintenant', Validators.required],
      image:        ['']
    });
  }

  ngOnInit() {
    // ← charger les catégories depuis db.json
    this.adminService.getCategories().subscribe({
      next: (cats) => {
        this.categories = cats.map(c => c.name);
      },
      error: () => {
        // fallback si API indisponible
        this.categories = ['Cuisine', 'Réparation', 'Cours', 'Jardinage', 'Bien-être', 'Nettoyage', 'Informatique'];
      }
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.modeEdit    = true;
      this.serviceId   = +id;
      this.loading     = true;
      this.serviceService.getById(this.serviceId).subscribe({
        next: (s) => {
          if (s) this.form.patchValue(s);
          this.loading = false;
        },
        error: () => {
          this.router.navigate(['/mes-services']);
        }
      });
    }
  }

  onCancel() {
    this.router.navigate(['/mes-services']);
  }

  onSubmit() {
    if (this.form.invalid) return;

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      this.router.navigate(['/login']);
      return;
    }

    this.loading = true;

    const cityCoords: { [key: string]: { lat: number, lng: number } } = {
      'Tunis':    { lat: 36.8065, lng: 10.1815 },
      'Sousse':   { lat: 35.8256, lng: 10.6369 },
      'La Marsa': { lat: 36.8781, lng: 10.3312 },
      'Ariana':   { lat: 36.8665, lng: 10.1647 },
      'Sfax':     { lat: 34.7406, lng: 10.7603 },
      'Bizerte':  { lat: 37.2744, lng: 9.8739 },
      'Hammamet': { lat: 36.3937, lng: 10.6051 }
    };

    const coords = cityCoords[this.form.value.ville] || cityCoords['Tunis'];

    const serviceData = {
      ...this.form.value,
      prestataireId: currentUser.id,
      ...coords
    };

    if (!this.modeEdit) {
      serviceData.noteMoyenne = 0;
      serviceData.nbAvis      = 0;
    }

    if (this.modeEdit && this.serviceId) {
      this.serviceService.update(this.serviceId, serviceData).subscribe(() => {
        this.router.navigate(['/mes-services']);
      });
    } else {
      this.serviceService.create(serviceData).subscribe(() => {
        this.router.navigate(['/mes-services']);
      });
    }
  }
}