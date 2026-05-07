import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { Chart, registerables, ChartOptions } from 'chart.js';
import { AdminService, User, Service } from '../services/admin.service';
import { forkJoin } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

Chart.register(...registerables);

const PALETTE = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316',
  '#6366f1', '#84cc16'
];

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminDashboardComponent implements OnInit, OnDestroy {

  providerDonutChart: Chart | null = null;
  servicePieChart:    Chart | null = null;
  metrics = { providers: 0, clients: 0, services: 0 };
  loading = true;
  error   = '';

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.refreshData();
  }

  refreshData(): void {
    this.loading = true;
    this.error   = '';

    // Détruire les charts existants avant de recharger
    this.providerDonutChart?.destroy();
    this.servicePieChart?.destroy();
    this.providerDonutChart = null;
    this.servicePieChart    = null;

    forkJoin({
      users:    this.adminService.getUsers(),
      services: this.adminService.getServices()
    }).pipe(
      catchError(err => {
        console.error('Erreur API:', err);
        this.error   = 'Impossible de contacter le serveur.';
        this.loading = false;
        return of({ users: [] as any[], services: [] as any[] });
      })
    ).subscribe(({ users, services }) => {
      if (!this.error) {
        this.metrics.providers = users.filter((u: any) => u.role === 'prestataire').length;
        this.metrics.clients   = users.filter((u: any) => u.role === 'client').length;
        this.metrics.services  = services.length;
        this.loading = false;

        // ← setTimeout garantit que le DOM est prêt avant de dessiner
        setTimeout(() => {
          this.renderDonut(users, services);
          this.renderPie(users, services);
        }, 100);
      }
    });
  }

  private renderDonut(users: any[], services: any[]): void {
    const catMap: Record<string, Set<number>> = {};
    services.forEach((s: any) => {
      const cat = s.categorie || 'Autre';
      if (!catMap[cat]) catMap[cat] = new Set();
      catMap[cat].add(s.prestataireId);
    });

    const labels = Object.keys(catMap);
    const data   = labels.map(k => catMap[k].size);
    const colors = PALETTE.slice(0, labels.length);

    const ctx = document.getElementById('providerDonutChart') as HTMLCanvasElement;
    if (!ctx) { console.error('Canvas providerDonutChart introuvable'); return; }

    this.providerDonutChart?.destroy();
    this.providerDonutChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderColor: '#ffffff',
          borderWidth: 3,
          hoverOffset: 10
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 16,
              font: { size: 12 },
              color: '#475569',
              usePointStyle: true,
              pointStyleWidth: 10
            }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.label} : ${ctx.parsed} prestataire(s)`
            }
          }
        }
      } as ChartOptions<'doughnut'>
    });
  }

  private renderPie(users: any[], services: any[]): void {
    const provMap: Record<string, number> = {};
    services.forEach((s: any) => {
      const p    = users.find((u: any) => u.id === s.prestataireId);
      const name = p ? `${p.prenom} ${p.nom}` : `Prestataire #${s.prestataireId}`;
      provMap[name] = (provMap[name] || 0) + 1;
    });

    const labels = Object.keys(provMap);
    const data   = Object.values(provMap);
    const colors = PALETTE.slice(0, labels.length);

    const ctx = document.getElementById('servicePieChart') as HTMLCanvasElement;
    if (!ctx) { console.error('Canvas servicePieChart introuvable'); return; }

    this.servicePieChart?.destroy();
    this.servicePieChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderColor: '#ffffff',
          borderWidth: 3,
          hoverOffset: 10
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 16,
              font: { size: 12 },
              color: '#475569',
              usePointStyle: true,
              pointStyleWidth: 10
            }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.label} : ${ctx.parsed} service(s)`
            }
          }
        }
      } as ChartOptions<'pie'>
    });
  }

  ngOnDestroy(): void {
    this.providerDonutChart?.destroy();
    this.servicePieChart?.destroy();
  }
}