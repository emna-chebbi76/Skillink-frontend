import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomeComponent } from './home/home.component';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { ExplorerComponent } from './explorer/explorer.component';
import { ServiceDetailComponent } from './service-detail/service-detail.component';
import { MesServicesComponent } from './mes-services/mes-services.component';
import { ServiceFormComponent } from './service-form/service-form.component';
import { ReservationsComponent } from './reservations/reservations.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ProfilComponent } from './profil/profil.component';
import { MessagesComponent } from './messages/messages.component';
import { ProviderBookingsComponent } from './provider-bookings/provider-bookings.component';
import { MesAvisComponent } from './mes-avis/mes-avis.component';

import { AuthGuard } from '../core/guards/auth.guard';
import { PrestataireGuard } from '../core/guards/prestataire.guard';
import { ClientGuard } from '../core/guards/client.guard';

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'explorer', component: ExplorerComponent, canActivate: [AuthGuard, ClientGuard] },
  { path: 'service/:id', component: ServiceDetailComponent },
  { path: 'mes-services', component: MesServicesComponent, canActivate: [AuthGuard, PrestataireGuard] },
  { path: 'mes-services/nouveau', component: ServiceFormComponent, canActivate: [AuthGuard, PrestataireGuard] },
  { path: 'mes-services/modifier/:id', component: ServiceFormComponent, canActivate: [AuthGuard, PrestataireGuard] },
  { path: 'reservations', component: ReservationsComponent, canActivate: [AuthGuard, ClientGuard] },
  { path: 'mes-avis', component: MesAvisComponent, canActivate: [AuthGuard, ClientGuard] },
  { path: 'gestion-reservations', component: ProviderBookingsComponent, canActivate: [AuthGuard, PrestataireGuard] },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard, PrestataireGuard] },
  { path: 'profil', component: ProfilComponent, canActivate: [AuthGuard] },
  { path: 'messages', component: MessagesComponent, canActivate: [AuthGuard] }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PagesRoutingModule { }
