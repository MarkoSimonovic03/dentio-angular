import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { MessageModule } from 'primeng/message';
import { CompanyDashboardSummary } from '../../core/models/dentio.models';
import { CompanyService } from '../../core/services/company.service';

@Component({
  imports: [DatePipe, RouterLink, ButtonModule, CardModule, TableModule, MessageModule],
  template: `
    <div class="page-title">
      <h1>Dashboard</h1>
      <div class="actions">
        <p-button label="Novi pacijent" icon="pi pi-plus" routerLink="/patients/create" />
        <p-button
          label="Pretraga pacijenata"
          icon="pi pi-search"
          severity="secondary"
          [outlined]="true"
          routerLink="/patients"
        />
      </div>
    </div>

    @if (error()) {
      <p-message severity="error" [text]="error()" />
    }
    @if (summary()) {
      <section class="grid-4">
        <p-card header="Pacijenti"
          ><div class="metric">{{ summary()!.patients_total }}</div>
          <p class="muted">Ukupno unetih pacijenata</p></p-card
        >
        <p-card header="Aktivne stavke"
          ><div class="metric">{{ summary()!.patients_with_open_tasks }}</div>
          <p class="muted">Pacijenti sa otvorenim zadacima</p></p-card
        >
        <p-card header="Danasnji termini"
          ><div class="metric">{{ summary()!.appointments_today }}</div>
          <p class="muted">Zakazano za danas</p></p-card
        >
        <p-card header="Dugovanja"
          ><div class="metric">{{ money(summary()!.outstanding_amount) }}</div>
          <p class="muted">Ukupna razlika cena - uplata</p></p-card
        >
      </section>

      <p-card class="section" header="Naredni termini">
        <p-table
          [value]="summary()!.upcoming_appointments || []"
          [loading]="loading()"
          [tableStyle]="{ 'min-width': '52rem' }"
        >
          <ng-template #header
            ><tr>
              <th>Vreme</th>
              <th>Pacijent</th>
              <th>Lekar</th>
              <th>Tip</th>
            </tr></ng-template
          >
          <ng-template #body let-a
            ><tr>
              <td>{{ a.starts_at | date: 'dd.MM.yyyy HH:mm' }}</td>
              <td>{{ a.patient?.full_name || '-' }}</td>
              <td>{{ a.assigned_to?.full_name || '-' }}</td>
              <td>{{ a.type }}</td>
            </tr></ng-template
          >
          <ng-template #emptymessage
            ><tr>
              <td colspan="4">Nema narednih termina.</td>
            </tr></ng-template
          >
        </p-table>
      </p-card>
    }
  `,
})
export class CompanyDashboardPage {
  private service = inject(CompanyService);
  loading = signal(true);
  error = signal('');
  summary = signal<CompanyDashboardSummary | null>(null);
  constructor() {
    this.load();
  }
  load(): void {
    this.service.dashboard().subscribe({
      next: (v) => this.summary.set(v),
      error: () => this.error.set('Dashboard nije mogao da se ucita.'),
      complete: () => this.loading.set(false),
    });
  }
  money(value: number): string {
    return `${Number(value || 0).toFixed(2)} RSD`;
  }
}
