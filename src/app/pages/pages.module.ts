import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgChartsModule } from 'ng2-charts';
import { SharedModule } from '../shared/shared.module';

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

import { PagesRoutingModule } from './pages-routing.module';
import { ReviewCardComponent } from '../features/reviews/components/review-card/review-card.component';
import { SubmitReviewComponent } from '../features/submit-review/submit-review.component';
import { StarRatingComponent } from '../features/reviews/components/star-rating/star-rating.component';

@NgModule({
  declarations: [
    HomeComponent,
    LoginComponent,
    RegisterComponent,
    ExplorerComponent,
    ServiceDetailComponent,
    MesServicesComponent,
    ServiceFormComponent,
    ReservationsComponent,
    DashboardComponent,
    ProfilComponent,
    MessagesComponent,
    ProviderBookingsComponent,
    MesAvisComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PagesRoutingModule,
    NgChartsModule,
    SharedModule,
    ReviewCardComponent,
    SubmitReviewComponent,
    StarRatingComponent
  ],
  exports: [
    HomeComponent,
    LoginComponent,
    RegisterComponent,
    ExplorerComponent,
    ServiceDetailComponent,
    MesServicesComponent,
    ServiceFormComponent,
    ReservationsComponent,
    DashboardComponent,
    ProfilComponent,
    MessagesComponent,
    ProviderBookingsComponent,
    MesAvisComponent
  ]
})
export class PagesModule { }
