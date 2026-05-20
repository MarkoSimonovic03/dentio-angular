import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { Company } from '../../core/models/dentio.models';
import { PlatformAdminService } from '../../core/services/platform-admin.service';
@Component({
  imports: [DatePipe, RouterLink, ButtonModule, CardModule, TableModule, TagModule],
  template: `@if (company()) {
    <div class="page-title">
      <div>
        <h1>{{ company()!.name }}</h1>
        <div class="muted">
          {{ company()!.address }} | {{ company()!.email || '-' }} | {{ company()!.phone || '-' }}
        </div>
      </div>
      <p-button
        label="Nazad"
        severity="secondary"
        [outlined]="true"
        routerLink="/admin/dashboard"
      />
    </div>
    <section class="grid-3">
      <p-card header="Osoblje"
        ><div class="metric">{{ company()!.staff_count || 0 }}</div></p-card
      ><p-card header="Pacijenti"
        ><div class="metric">{{ company()!.patients_count || 0 }}</div></p-card
      ><p-card header="Termini/Intervencije"
        ><div class="metric">
          {{ company()!.scheduled_appointments_count || 0 }} /
          {{ company()!.interventions_count || 0 }}
        </div></p-card
      >
    </section>
    <section class="grid-2 section">
      <p-card header="Osoblje kompanije"
        ><p-table [value]="company()!.users || []"
          ><ng-template #header
            ><tr>
              <th>Ime</th>
              <th>Email</th>
              <th>Telefon</th>
              <th>Uloga</th>
            </tr></ng-template
          ><ng-template #body let-u
            ><tr>
              <td>{{ u.full_name }}</td>
              <td>{{ u.email }}</td>
              <td>{{ u.phone || '-' }}</td>
              <td>{{ u.role }}</td>
            </tr></ng-template
          ><ng-template #emptymessage
            ><tr>
              <td colspan="4">Nema osoblja.</td>
            </tr></ng-template
          ></p-table
        ></p-card
      ><p-card header="Poslednji pacijenti"
        ><p-table [value]="company()!.patients || []"
          ><ng-template #header
            ><tr>
              <th>Pacijent</th>
              <th>Telefon</th>
              <th>Status</th>
            </tr></ng-template
          ><ng-template #body let-p
            ><tr>
              <td>{{ p.full_name }}</td>
              <td>{{ p.phone || '-' }}</td>
              <td><p-tag [value]="p.manual_status" /></td></tr></ng-template
          ><ng-template #emptymessage
            ><tr>
              <td colspan="3">Nema pacijenata.</td>
            </tr></ng-template
          ></p-table
        ></p-card
      >
    </section>
    <p-card class="section" header="Poslednje pozivnice"
      ><p-table [value]="company()!.invites || []"
        ><ng-template #header
          ><tr>
            <th>Email</th>
            <th>Uloga</th>
            <th>Status</th>
            <th>Istice</th>
            <th>Kreirano</th>
          </tr></ng-template
        ><ng-template #body let-i
          ><tr>
            <td>{{ i.email }}</td>
            <td>{{ i.role }}</td>
            <td>
              <p-tag
                [value]="i.accepted_at ? 'Prihvaceno' : 'Ceka odgovor'"
                [severity]="i.accepted_at ? 'success' : 'warn'"
              />
            </td>
            <td>{{ i.expires_at | date: 'dd.MM.yyyy HH:mm' }}</td>
            <td>{{ i.created_at | date: 'dd.MM.yyyy HH:mm' }}</td>
          </tr></ng-template
        ><ng-template #emptymessage
          ><tr>
            <td colspan="5">Nema pozivnica.</td>
          </tr></ng-template
        ></p-table
      ></p-card
    >
  }`,
})
export class PlatformCompanyPage {
  private route = inject(ActivatedRoute);
  private service = inject(PlatformAdminService);
  company = signal<Company | null>(null);
  constructor() {
    this.service
      .company(this.route.snapshot.paramMap.get('id')!)
      .subscribe((c) => this.company.set(c));
  }
}
