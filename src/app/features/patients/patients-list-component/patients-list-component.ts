import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { Patient, PaginationMeta } from '../../../core/models/dentio.models';
import { displayLabel, patientStatusLabels } from '../../../core/utils/display-labels';
import { PatientService } from '../services/patient.service';

@Component({
  selector: 'app-patients-list-component',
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
  templateUrl: './patients-list-component.html',
  styleUrl: './patients-list-component.scss',
})
export class PatientsListComponent implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(PatientService);
  protected readonly String = String;
  patients = signal<Patient[]>([]);
  meta = signal<PaginationMeta | null>(null);
  loading = signal(false);
  statuses = [
    { label: 'Aktivan', value: 'active' },
    { label: 'Neaktivan', value: 'inactive' },
    { label: 'Prebačen', value: 'transferred' },
    { label: 'Završen', value: 'completed' },
  ];
  currentPage = signal(1);
  filters = this.buildFiltersForm();
  ngOnInit(): void {
    this.fetchPatients();
  }

  fetchPatients(page = this.currentPage()): void {
    this.currentPage.set(page);
    this.loading.set(true);
    this.service
      .list({ ...this.filters.getRawValue(), page })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (res) => {
          this.patients.set(res.data);
          this.meta.set(res.meta ?? null);
        },
      });
  }

  applyFilters(): void {
    this.currentPage.set(1);
    this.fetchPatients();
  }

  resetFilters(): void {
    this.filters.reset({ search: '', status: '' });
    this.applyFilters();
  }

  handlePageChange(event: PaginatorState): void {
    this.currentPage.set((event.page ?? 0) + 1);
    this.fetchPatients();
  }
  statusLabel(status: string): string {
    return displayLabel(patientStatusLabels, status);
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

  private buildFiltersForm() {
    return this.fb.nonNullable.group({ search: '', status: '' });
  }
}
