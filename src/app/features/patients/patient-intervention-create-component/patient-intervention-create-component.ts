import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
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
  selector: 'app-patient-intervention-create-component',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    CardModule,
    InputTextModule,
    InputNumberModule,
    TextareaModule,
    SelectModule,
  ],
  templateUrl: './patient-intervention-create-component.html',
  styleUrl: './patient-intervention-create-component.scss',
})
export class PatientInterventionCreateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PatientService);
  private staffService = inject(CompanyStaffService);
  id = this.route.snapshot.paramMap.get('id')!;
  today = new Date().toISOString().slice(0, 10);
  staffOptions = signal<StaffOption[]>([]);
  staffLoading = signal(false);
  staffError = signal<string | null>(null);
  form = this.buildInterventionForm();
  ngOnInit(): void {
    this.fetchStaffOptions();
  }

  createIntervention() {
    const v = this.form.getRawValue();
    this.service
      .createIntervention(this.id, { ...v, performed_by_user_id: v.performed_by_user_id ?? null })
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

  private buildInterventionForm() {
    return this.fb.nonNullable.group({
      title: ['', Validators.required],
      intervention_date: [this.today, Validators.required],
      performed_by_user_id: this.fb.control<number | null>(null),
      description: [''],
      next_step: [''],
      total_cost: [0],
      paid_amount: [0],
      task_due_date: [''],
    });
  }
}
