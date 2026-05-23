import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { MessageModule } from 'primeng/message';
import { CompanyDashboardSummary } from '../../../core/models/dentio.models';
import { appointmentTypeLabels, displayLabel } from '../../../core/utils/display-labels';
import { DashboardService } from '../services/dashboard.service';

@Component({
  selector: 'app-company-dashboard-component',
  imports: [DatePipe, RouterLink, ButtonModule, CardModule, TableModule, MessageModule],
  templateUrl: './company-dashboard-component.html',
  styleUrl: './company-dashboard-component.scss',
})
export class CompanyDashboardComponent implements OnInit {
  private service = inject(DashboardService);
  loading = signal(true);
  error = signal('');
  summary = signal<CompanyDashboardSummary | null>(null);
  ngOnInit(): void {
    this.fetchCompanyDashboardData();
  }

  fetchCompanyDashboardData(): void {
    this.service
      .dashboard()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (v) => this.summary.set(v),
        error: () => this.error.set('Kontrolna tabla nije mogla da se učita.'),
      });
  }
  money(value: number): string {
    return `${Number(value || 0).toFixed(2)} RSD`;
  }
  appointmentTypeLabel(type: string): string {
    return displayLabel(appointmentTypeLabels, type);
  }
}
