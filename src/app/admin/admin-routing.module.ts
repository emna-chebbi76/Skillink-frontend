import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminLayoutComponent } from './layout/admin-layout.component';
import { AdminCategoriesComponent } from './categories/admin-categories.component';
import { AdminGuard } from '../core/guards/admin.guard';
import { AdminDashboardComponent } from './dashboard/admin.component';
import { AdminUsersComponent } from './users/users.component';
import { AdminRolesComponent } from './roles/roles.component';

const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [AdminGuard],
    children: [
      { path: 'dashboard',  component: AdminDashboardComponent },
      { path: 'categories', component: AdminCategoriesComponent },
      { path: 'users',      component: AdminUsersComponent },
      { path: 'roles',      component: AdminRolesComponent },
      { path: '',           redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule {}