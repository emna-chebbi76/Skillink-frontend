import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { AdminRoutingModule } from './admin-routing.module';
import { NgChartsModule } from 'ng2-charts';
import { DecimalPipe } from '@angular/common';

import { AdminCategoriesComponent } from './categories/admin-categories.component';
import { AdminLayoutComponent } from './layout/admin-layout.component';
import { AdminDashboardComponent } from './dashboard/admin.component';
import { AdminGuard } from '../core/guards/admin.guard';
import { AdminUsersComponent } from './users/users.component';
import { AdminRolesComponent } from './roles/roles.component';

@NgModule({
  declarations: [
    AdminCategoriesComponent,
    AdminLayoutComponent,
    AdminDashboardComponent,
    AdminUsersComponent,
    AdminRolesComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    AdminRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
    NgChartsModule
  ],
  providers: [AdminGuard, DecimalPipe]
})
export class AdminModule {}