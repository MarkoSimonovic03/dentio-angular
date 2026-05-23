import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { User } from '../../../core/models/dentio.models';
import { CompanyStaffService } from '../../company/services/company-staff.service';
import { PatientService } from '../services/patient.service';

interface StaffOption {
  label: string;
  value: number;
}

@Component({
  selector: 'app-patient-appointment-create-component',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    CardModule,
    InputTextModule,
    TextareaModule,
    SelectModule,
  ],
  templateUrl: './patient-appointment-create-component.html',
  styleUrl: './patient-appointment-create-component.scss',
})
export class PatientAppointmentCreateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PatientService);
  private staffService = inject(CompanyStaffService);
  id = this.route.snapshot.paramMap.get('id')!;
  types = [
    { label: 'Pregled', value: 'checkup' },
    { label: 'Intervencija', value: 'intervention' },
    { label: 'Kontrola', value: 'control' },
  ];
  staffOptions = signal<StaffOption[]>([]);
  staffLoading = signal(false);
  staffError = signal<string | null>(null);
  form = this.buildAppointmentForm();
  ngOnInit(): void {
    this.fetchStaffOptions();
  }

  createAppointment() {
    const v = this.form.getRawValue();
    this.service
      .createAppointment(this.id, { ...v, assigned_user_id: v.assigned_user_id ?? null })
      .subscribe(() => this.router.navigate(['/patients', this.id]));
  }
  private fetchStaffOptions() {
    this.staffLoading.set(true);
    this.staffError.set(null);
    this.staffService
      .staff()
      .pipe(finalize(() => this.staffLoading.set(false)))
      .subscribe({
        next: (users) => {
          this.staffOptions.set(
            users
              .filter((user) => user.role === 'dentist')
              .map((user) => ({ label: this.staffLabel(user), value: user.id })),
          );
        },
        error: () => {
          this.staffOptions.set([]);
          this.staffError.set('Članovi tima nisu mogli da se učitaju.');
        },
      });
  }
  private staffLabel(user: User): string {
    return user.full_name || user.name || user.email;
  }

  private buildAppointmentForm() {
    return this.fb.nonNullable.group({
      starts_at: ['', Validators.required],
      ends_at: [''],
      type: ['checkup', Validators.required],
      assigned_user_id: this.fb.control<number | null>(null),
      notes: [''],
      reminder_staff_at: [''],
      reminder_patient_at: [''],
    });
  }
}
