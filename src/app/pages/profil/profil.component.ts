import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-profil',
  templateUrl: './profil.component.html',
  styleUrls: ['./profil.component.scss']
})
export class ProfilComponent implements OnInit {
  currentUser: User | null = null;
  profileForm: FormGroup;
  passwordForm: FormGroup;
  isSaving = false;
  isSavingPassword = false;
  isDeletingAccount = false;
  successMessage = '';
  passwordSuccess = '';
  passwordError = '';
  previewImage: string | null = null;
  showPasswordModal = false;
  showDeleteModal = false;
  deleteConfirmText = '';

  constructor(private authService: AuthService, private fb: FormBuilder) {
    this.profileForm = this.fb.group({
      prenom:    ['', Validators.required],
      nom:       ['', Validators.required],
      email:     [{ value: '', disabled: true }, [Validators.required, Validators.email]],
      telephone: [''],
      bio:       ['']
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword:     ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (this.currentUser) {
      // Nettoyer le préfixe +216 pour n'afficher que les chiffres dans le champ
      const tel = (this.currentUser.telephone || '')
        .replace(/^\+216\s?/, '')
        .trim();

      this.profileForm.patchValue({
        prenom:    this.currentUser.prenom,
        nom:       this.currentUser.nom,
        email:     this.currentUser.email,
        telephone: tel,
        bio:       this.currentUser.bio || ''
      });

      if (this.currentUser.avatar) {
        this.previewImage = this.currentUser.avatar;
      }
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => { this.previewImage = e.target.result; };
      reader.readAsDataURL(file);
    }
  }

  onSubmit(): void {
    if (this.profileForm.invalid) return;
    this.isSaving = true;

    const raw = this.profileForm.getRawValue();

    // Ajouter +216 avant de sauvegarder
    const telephone = raw.telephone
      ? (raw.telephone.startsWith('+216') ? raw.telephone : `+216 ${raw.telephone}`)
      : '';

    const updatedData: Partial<User> = {
      ...raw,
      telephone,
      avatar: this.previewImage || undefined
    };

    this.authService.updateUser(updatedData).subscribe({
      next: (user) => {
        this.currentUser = user;
        // Afficher sans le +216 dans le champ
        const tel = (user.telephone || '').replace(/^\+216\s?/, '').trim();
        this.profileForm.patchValue({
          prenom:    user.prenom,
          nom:       user.nom,
          email:     user.email,
          telephone: tel,
          bio:       user.bio || ''
        });
        this.isSaving = false;
        this.successMessage = 'Profil mis à jour avec succès !';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.isSaving = false; }
    });
  }

  openPasswordModal():  void { this.showPasswordModal = true; this.passwordForm.reset(); this.passwordError = ''; this.passwordSuccess = ''; }
  closePasswordModal(): void { this.showPasswordModal = false; }

  onChangePassword(): void {
    if (this.passwordForm.invalid) return;
    const { currentPassword, newPassword, confirmPassword } = this.passwordForm.value;

    if (newPassword !== confirmPassword) {
      this.passwordError = 'Les mots de passe ne correspondent pas.';
      return;
    }
    if (currentPassword !== (this.currentUser as any)?.password) {
      this.passwordError = 'Mot de passe actuel incorrect.';
      return;
    }

    this.isSavingPassword = true;
    this.passwordError = '';

    this.authService.updateUser({ password: newPassword } as any).subscribe({
      next: () => {
        this.isSavingPassword = false;
        this.passwordSuccess = 'Mot de passe modifié avec succès !';
        setTimeout(() => this.closePasswordModal(), 2000);
      },
      error: () => {
        this.isSavingPassword = false;
        this.passwordError = 'Erreur lors de la modification.';
      }
    });
  }

  openDeleteModal():  void { this.showDeleteModal = true; this.deleteConfirmText = ''; }
  closeDeleteModal(): void { this.showDeleteModal = false; }

  onDeleteAccount(): void {
    if (this.deleteConfirmText !== 'SUPPRIMER') return;
    this.isDeletingAccount = true;
    this.authService.deleteAccount().subscribe({
      next: () => {
        this.isDeletingAccount = false;
        this.authService.logout();
      },
      error: () => { this.isDeletingAccount = false; }
    });
  }

  getInitials(user: User): string {
    return `${user.prenom[0]}${user.nom[0]}`.toUpperCase();
  }
}