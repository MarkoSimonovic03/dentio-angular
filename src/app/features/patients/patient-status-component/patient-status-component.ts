import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { PatientService } from '../services/patient.service';
import { PatientStatus } from '../../../core/models/dentio.models';
@Component({
  selector: 'app-patient-status-component',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    CardModule,
    SelectModule,
    TextareaModule,
  ],
  templateUrl: './patient-status-component.html',
  styleUrl: './patient-status-component.scss',
})
export class PatientStatusComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PatientService);
  id = this.route.snapshot.paramMap.get('id')!;
  loading = signal(true);
  statuses = [
    { label: 'Aktivan', value: 'active' },
    { label: 'Neaktivan', value: 'inactive' },
    { label: 'Prebačen', value: 'transferred' },
    { label: 'Završen', value: 'completed' },
  ];
  form = this.buildStatusForm();
  ngOnInit(): void {
    this.fetchPatientStatus();
  }

  private fetchPatientStatus(): void {
    this.service
      .get(this.id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe((p) =>
        this.form.patchValue({
          manual_status: p.manual_status,
          manual_status_reason: p.manual_status_reason ?? '',
        }),
      );
  }

  updatePatientStatus() {
    const v = this.form.getRawValue();
    this.service
      .updateStatus(this.id, v.manual_status, v.manual_status_reason)
      .subscribe(() => this.router.navigate(['/patients', this.id]));
  }

  private buildStatusForm() {
    return this.fb.nonNullable.group({
      manual_status: ['active' as PatientStatus, Validators.required],
      manual_status_reason: [''],
    });
  }
}
