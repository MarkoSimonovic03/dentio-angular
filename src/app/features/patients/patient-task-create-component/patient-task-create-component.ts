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
  selector: 'app-patient-task-create-component',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    CardModule,
    InputTextModule,
    TextareaModule,
    SelectModule,
  ],
  templateUrl: './patient-task-create-component.html',
  styleUrl: './patient-task-create-component.scss',
})
export class PatientTaskCreateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PatientService);
  private staffService = inject(CompanyStaffService);
  id = this.route.snapshot.paramMap.get('id')!;
  staffOptions = signal<StaffOption[]>([]);
  staffLoading = signal(false);
  staffError = signal<string | null>(null);
  form = this.buildTaskForm();
  ngOnInit(): void {
    this.fetchStaffOptions();
  }

  createTask() {
    const v = this.form.getRawValue();
    this.service
      .createTask(this.id, {
        ...v,
        assigned_to_user_id: v.assigned_to_user_id ?? null,
        status: 'open',
      })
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

  private buildTaskForm() {
    return this.fb.nonNullable.group({
      description: ['', Validators.required],
      due_date: [''],
      assigned_to_user_id: this.fb.control<number | null>(null),
    });
  }
}
