import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TabsModule } from 'primeng/tabs';
import { PatientPortal } from '../../../core/models/dentio.models';
import {
  appointmentStatusLabels,
  appointmentTypeLabels,
  displayLabel,
  patientStatusLabels,
  taskStatusLabels,
} from '../../../core/utils/display-labels';
import { PatientPortalService } from '../services/patient-portal.service';

@Component({
  selector: 'app-patient-portal-component',
  imports: [DatePipe, CardModule, TableModule, TagModule, TabsModule],
  templateUrl: './patient-portal-component.html',
  styleUrl: './patient-portal-component.scss',
})
export class PatientPortalComponent implements OnInit {
  private service = inject(PatientPortalService);
  portal = signal<PatientPortal | null>(null);
  loading = signal(true);

  ngOnInit(): void {
    this.fetchPatientPortalData();
  }

  fetchPatientPortalData(): void {
    this.loading.set(true);
    this.service
      .me()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe((portal) => this.portal.set(portal));
  }

  patientStatusLabel(status: string | null | undefined): string {
    return displayLabel(patientStatusLabels, status);
  }

  appointmentStatusLabel(status: string): string {
    return displayLabel(appointmentStatusLabels, status);
  }

  appointmentTypeLabel(type: string): string {
    return displayLabel(appointmentTypeLabels, type);
  }

  taskStatusLabel(status: string): string {
    return displayLabel(taskStatusLabels, status);
  }

  money(value: number): string {
    return `${Number(value || 0).toFixed(2)} RSD`;
  }
}
