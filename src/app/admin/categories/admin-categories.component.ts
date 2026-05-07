import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { AdminService, Category } from '../services/admin.service';

@Component({
  selector: 'app-admin-categories',
  templateUrl: './admin-categories.component.html',
  styleUrls: ['./admin-categories.component.scss']
})
export class AdminCategoriesComponent implements OnInit {
  categories: Category[] = [];
  loading = true;
  error = '';
  showModal = false;

  iconOptions = [
    { value: 'fas fa-wrench',        label: 'Réparation' },
    { value: 'fas fa-chalkboard-teacher', label: 'Cours' },
    { value: 'fas fa-utensils',      label: 'Cuisine' },
    { value: 'fas fa-leaf',          label: 'Jardinage' },
    { value: 'fas fa-spa',           label: 'Bien-être' },
    { value: 'fas fa-broom',         label: 'Nettoyage' },
    { value: 'fas fa-laptop',        label: 'Informatique' },
    { value: 'fas fa-car',           label: 'Automobile' },
    { value: 'fas fa-paint-roller',  label: 'Peinture' },
    { value: 'fas fa-bolt',          label: 'Électricité' },
    { value: 'fas fa-camera',        label: 'Photographie' },
    { value: 'fas fa-music',         label: 'Musique' },
    { value: 'fas fa-dog',           label: 'Animaux' },
    { value: 'fas fa-heartbeat',     label: 'Santé' },
    { value: 'fas fa-truck',         label: 'Transport' },
    { value: 'fas fa-tag',           label: 'Autre' }
  ];

  form = this.fb.group({
    name:        ['', Validators.required],
    description: [''],
    icon:        ['fas fa-tag']
  });

  constructor(private fb: FormBuilder, private admin: AdminService) {}

  ngOnInit(): void { this.load(); }

  load() {
    this.loading = true;
    this.error = '';
    this.admin.getCategories().subscribe({
      next: list => { this.categories = list; this.loading = false; },
      error: err  => { this.error = 'Erreur : ' + (err.message || JSON.stringify(err)); this.loading = false; }
    });
  }

  openModal()  { this.showModal = true; }
  closeModal() { this.showModal = false; this.form.reset({ icon: 'fas fa-tag' }); }

  selectIcon(value: string) {
    this.form.patchValue({ icon: value });
  }

  submit() {
    const cat: Category = {
      name:        this.form.value.name!,
      description: this.form.value.description ?? '',
      icon:        this.form.value.icon ?? 'fas fa-tag'
    };
    this.admin.createCategory(cat).subscribe(() => {
      this.closeModal();
      this.load();
    });
  }

  delete(id: number) {
    this.admin.deleteCategory(id).subscribe(() => this.load());
  }
}