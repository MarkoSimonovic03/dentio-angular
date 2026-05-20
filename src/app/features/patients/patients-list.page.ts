import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { Patient, PaginationMeta } from '../../core/models/dentio.models';
import { PatientService } from '../../core/services/patient.service';

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    CardModule,
    InputTextModule,
    SelectModule,
    TableModule,
    TagModule,
    PaginatorModule,
  ],
  template: `
    <div class="page-title">
      <h1>Pacijenti</h1>
      <p-button label="Novi pacijent" icon="pi pi-plus" routerLink="/patients/create" />
    </div>

    <p-card header="Lista pacijenata">
      <form class="actions" [formGroup]="filters" (ngSubmit)="load(1)">
        <input
          pInputText
          placeholder="Ime, prezime, telefon ili email"
          formControlName="search"
          style="min-width: 260px"
        />
        <p-select
          [options]="statuses"
          optionLabel="label"
          optionValue="value"
          placeholder="Status"
          formControlName="status"
          [showClear]="true"
        />
        <p-button type="submit" label="Pretrazi" icon="pi pi-search" />
        <p-button
          type="button"
          label="Reset"
          icon="pi pi-refresh"
          severity="secondary"
          [outlined]="true"
          (onClick)="reset()"
        />
      </form>

      <p-table
        class="section"
        [value]="patients()"
        [loading]="loading()"
        [tableStyle]="{ 'min-width': '64rem' }"
      >
        <ng-template #header
          ><tr>
            <th>Pacijent</th>
            <th>Telefon</th>
            <th>Status</th>
            <th>Primarni lekar</th>
            <th>Aktivne stavke</th>
            <th></th></tr
        ></ng-template>
        <ng-template #body let-p>
          <tr>
            <td>
              <a [routerLink]="['/patients', p.id]">{{ p.full_name }}</a>
            </td>
            <td>{{ p.phone || '-' }}</td>
            <td>
              <p-tag [value]="p.manual_status" [severity]="statusSeverity(p.manual_status)" />
            </td>
            <td>{{ p.primary_dentist?.full_name || '-' }}</td>
            <td>
              <p-tag
                [value]="String(p.open_tasks_count || 0)"
                [severity]="(p.open_tasks_count || 0) > 0 ? 'warn' : 'secondary'"
              />
            </td>
            <td>
              <p-button
                icon="pi pi-eye"
                [rounded]="true"
                [text]="true"
                [routerLink]="['/patients', p.id]"
              />
            </td>
          </tr>
        </ng-template>
        <ng-template #emptymessage
          ><tr>
            <td colspan="6">Nema rezultata.</td>
          </tr></ng-template
        >
      </p-table>
      @if (meta()) {
        <p-paginator
          [first]="(meta()!.current_page - 1) * meta()!.per_page"
          [rows]="meta()!.per_page"
          [totalRecords]="meta()!.total"
          (onPageChange)="page($event)"
        />
      }
    </p-card>
  `,
})
export class PatientsListPage {
  private fb = inject(FormBuilder);
  private service = inject(PatientService);
  protected readonly String = String;
  patients = signal<Patient[]>([]);
  meta = signal<PaginationMeta | null>(null);
  loading = signal(false);
  statuses = [
    { label: 'Aktivan', value: 'active' },
    { label: 'Neaktivan', value: 'inactive' },
    { label: 'Prebacen', value: 'transferred' },
    { label: 'Zavrsen', value: 'completed' },
  ];
  filters = this.fb.nonNullable.group({ search: '', status: '' });
  constructor() {
    this.load();
  }
  load(page = 1): void {
    this.loading.set(true);
    this.service.list({ ...this.filters.getRawValue(), page }).subscribe({
      next: (res) => {
        this.patients.set(res.data);
        this.meta.set(res.meta ?? null);
      },
      complete: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
  }
  reset(): void {
    this.filters.reset({ search: '', status: '' });
    this.load(1);
  }
  page(event: PaginatorState): void {
    this.load((event.page ?? 0) + 1);
  }
  statusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    return status === 'active'
      ? 'success'
      : status === 'inactive'
        ? 'secondary'
        : status === 'transferred'
          ? 'warn'
          : 'info';
  }
}
