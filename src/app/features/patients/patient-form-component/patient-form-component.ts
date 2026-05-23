import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { User } from '../../../core/models/dentio.models';
import { CompanyStaffService } from '../../company/services/company-staff.service';
import { PatientService } from '../services/patient.service';

interface DentistOption {
  label: string;
  value: number;
}

@Component({
  selector: 'app-patient-form-component',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    CardModule,
    InputTextModule,
    TextareaModule,
    SelectModule,
  ],
  templateUrl: './patient-form-component.html',
  styleUrl: './patient-form-component.scss',
})
export class PatientFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PatientService);
  private staffService = inject(CompanyStaffService);
  private messages = inject(MessageService);
  id = signal<string | null>(this.route.snapshot.paramMap.get('id'));
  loading = signal(!!this.id());
  saving = signal(false);
  dentistsLoading = signal(false);
  dentistsError = signal<string | null>(null);
  dentists = signal<DentistOption[]>([]);
  form = this.buildPatientForm();
  ngOnInit(): void {
    this.fetchDentistOptions();
    this.fetchPatientForEdit();
  }

  private fetchPatientForEdit(): void {
    const id = this.id();
    if (id)
      this.service
        .get(id)
        .pipe(finalize(() => this.loading.set(false)))
        .subscribe((p) =>
          this.form.patchValue({
            first_name: p.first_name ?? '',
            last_name: p.last_name ?? '',
            phone: p.phone ?? '',
            email: p.email ?? '',
            address: p.address ?? '',
            notes: p.notes ?? '',
            primary_dentist_id: p.primary_dentist_id ?? null,
          }),
        );
  }

  submitPatientForm(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const raw = this.form.getRawValue();
    const payload = { ...raw, primary_dentist_id: raw.primary_dentist_id ?? null };
    const request = this.id()
      ? this.service.update(this.id()!, payload)
      : this.service.create(payload);
    request.subscribe({
      next: (p) => {
        this.messages.add({
          severity: 'success',
          summary: 'Sačuvano',
          detail: 'Pacijent je sačuvan.',
        });
        this.router.navigate(['/patients', p.id]);
      },
      error: () => this.saving.set(false),
    });
  }
  private fetchDentistOptions(): void {
    this.dentistsLoading.set(true);
    this.dentistsError.set(null);
    this.staffService
      .staff()
      .pipe(finalize(() => this.dentistsLoading.set(false)))
      .subscribe({
        next: (users) => {
          this.dentists.set(
            users
              .filter((user) => !user.role || user.role === 'dentist')
              .map((user) => ({ label: this.dentistLabel(user), value: user.id })),
          );
        },
        error: () => {
          this.dentists.set([]);
          this.dentistsError.set('Stomatolozi nisu mogli da se učitaju.');
        },
      });
  }
  private dentistLabel(user: User): string {
    return user.full_name || user.name || user.email;
  }

  private buildPatientForm() {
    return this.fb.nonNullable.group({
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      phone: ['', Validators.required],
      email: [''],
      address: ['', Validators.required],
      primary_dentist_id: this.fb.control<number | null>(null),
      notes: [''],
    });
  }
}
