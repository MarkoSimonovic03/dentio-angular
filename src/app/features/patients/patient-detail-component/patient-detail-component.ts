import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TabsModule } from 'primeng/tabs';
import { MessageService } from 'primeng/api';
import { Patient } from '../../../core/models/dentio.models';
import {
  appointmentStatusLabels,
  appointmentTypeLabels,
  displayLabel,
  patientStatusLabels,
  taskStatusLabels,
} from '../../../core/utils/display-labels';
import { PatientService } from '../services/patient.service';

@Component({
  selector: 'app-patient-detail-component',
  imports: [DatePipe, RouterLink, ButtonModule, CardModule, TableModule, TagModule, TabsModule],
  templateUrl: './patient-detail-component.html',
  styleUrl: './patient-detail-component.scss',
})
export class PatientDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private service = inject(PatientService);
  private messages = inject(MessageService);
  patient = signal<Patient | null>(null);
  loading = signal(true);
  id = this.route.snapshot.paramMap.get('id')!;
  ngOnInit(): void {
    this.fetchPatientDetails();
  }

  fetchPatientDetails(): void {
    this.loading.set(true);
    this.service
      .get(this.id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe((p) => this.patient.set(p));
  }

  completeTask(taskId: number): void {
    this.service.completeTask(this.id, taskId).subscribe(() => {
      this.messages.add({ severity: 'success', summary: 'Zadatak završen' });
      this.fetchPatientDetails();
    });
  }
  invitePatientToPortal(): void {
    this.service.inviteToPortal(this.id).subscribe((invite) => {
      this.messages.add({
        severity: 'success',
        summary: 'Pozivnica poslata',
        detail: invite.email,
      });
      this.fetchPatientDetails();
    });
  }
  money(value: number): string {
    return `${Number(value || 0).toFixed(2)} RSD`;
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
}
