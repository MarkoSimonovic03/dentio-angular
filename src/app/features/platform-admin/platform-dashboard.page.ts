import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { Company } from '../../core/models/dentio.models';
import { PlatformAdminService } from '../../core/services/platform-admin.service';
@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    CardModule,
    InputTextModule,
    TableModule,
    TagModule,
  ],
  template: `<div class="page-title"><h1>Platform Admin</h1></div>
    <section class="grid-3">
      <p-card styleClass="metric-card" header="Kompanije"
        ><div class="metric">{{ summary()['companies_total'] || 0 }}</div></p-card
      ><p-card styleClass="metric-card" header="Korisnici"
        ><div class="metric">{{ summary()['users_total'] || 0 }}</div></p-card
      ><p-card styleClass="metric-card" header="Medicinsko osoblje"
        ><div class="metric">
          {{ (summary()['dentists_total'] || 0) + (summary()['nurses_total'] || 0) }}
        </div></p-card
      >
    </section>
    <p-card class="section" header="Pozovi company owner-a"
      ><form class="actions" [formGroup]="inviteForm" (ngSubmit)="invite()">
        <input
          pInputText
          type="email"
          formControlName="email"
          placeholder="owner@kompanija.rs"
        /><p-button type="submit" label="Posalji invite" icon="pi pi-send" /></form></p-card
    ><p-card class="section" header="Kompanije na platformi"
      ><form class="actions" [formGroup]="searchForm" (ngSubmit)="load()">
        <input pInputText formControlName="search" placeholder="Naziv, adresa ili email" /><p-button
          type="submit"
          label="Pretrazi"
          icon="pi pi-search"
        />
      </form>
      <p-table class="section" [value]="companies()"
        ><ng-template #header
          ><tr>
            <th>Kompanija</th>
            <th>Osoblje</th>
            <th>Pacijenti</th>
            <th>Aktivni termini</th>
            <th>Pending invite</th>
          </tr></ng-template
        ><ng-template #body let-c
          ><tr>
            <td>
              <a [routerLink]="['/admin/companies', c.id]"
                ><b>{{ c.name }}</b></a
              ><br /><span class="muted">{{ c.address }}</span>
            </td>
            <td>
              {{ c.staff_count || 0 }}<br /><span class="muted"
                >D: {{ c.dentists_count || 0 }}, S: {{ c.nurses_count || 0 }}</span
              >
            </td>
            <td>{{ c.patients_count || 0 }}</td>
            <td>{{ c.scheduled_appointments_count || 0 }}</td>
            <td>
              <p-tag
                [value]="String(c.pending_invites_count || 0)"
                [severity]="(c.pending_invites_count || 0) > 0 ? 'warn' : 'secondary'"
              />
            </td></tr></ng-template></p-table
    ></p-card>`,
})
export class PlatformDashboardPage {
  private fb = inject(FormBuilder);
  private service = inject(PlatformAdminService);
  protected readonly String = String;
  summary = signal<Record<string, number>>({});
  companies = signal<Company[]>([]);
  searchForm = this.fb.nonNullable.group({ search: '' });
  inviteForm = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email]] });
  constructor() {
    this.load();
  }
  load() {
    this.service.dashboard(this.searchForm.controls.search.value).subscribe((res) => {
      this.summary.set(res.summary || {});
      const c: any = res.companies;
      this.companies.set(Array.isArray(c) ? c : c?.data || []);
    });
  }
  invite() {
    if (this.inviteForm.invalid) return;
    this.service
      .inviteOwner(this.inviteForm.controls.email.value)
      .subscribe(() => this.inviteForm.reset({ email: '' }));
  }
}
