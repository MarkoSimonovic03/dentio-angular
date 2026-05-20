import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { User } from '../../core/models/dentio.models';
import { CompanyService } from '../../core/services/company.service';
import { PatientService } from '../../core/services/patient.service';

interface StaffOption {
  label: string;
  value: number;
}

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    CardModule,
    InputTextModule,
    TextareaModule,
    SelectModule,
  ],
  template: `<div class="page-title">
      <h1>Zakazi termin</h1>
      <p-button
        label="Nazad"
        severity="secondary"
        [outlined]="true"
        [routerLink]="['/patients', id]"
      />
    </div>
    <p-card
      ><form class="form-grid" [formGroup]="form" (ngSubmit)="save()">
        <div class="form-field">
          <label>Pocetak</label
          ><input pInputText type="datetime-local" formControlName="starts_at" />
        </div>
        <div class="form-field">
          <label>Kraj</label><input pInputText type="datetime-local" formControlName="ends_at" />
        </div>
        <div class="form-field">
          <label>Tip termina</label><p-select [options]="types" formControlName="type" />
        </div>
        <div class="form-field">
          <label>Assigned dentist/staff</label
          ><p-select
            formControlName="assigned_user_id"
            [options]="staffOptions()"
            optionLabel="label"
            optionValue="value"
            placeholder="Select staff member"
            [showClear]="true"
            [loading]="staffLoading()"
            [disabled]="staffLoading() || !!staffError()"
          />
          @if (staffError()) {
            <small class="error-text">{{ staffError() }}</small>
          }
        </div>
        <div class="form-field full">
          <label>Napomena</label><textarea pTextarea rows="4" formControlName="notes"></textarea>
        </div>
        <div class="form-field">
          <label>Podsetnik osoblju</label
          ><input pInputText type="datetime-local" formControlName="reminder_staff_at" />
        </div>
        <div class="form-field">
          <label>Podsetnik pacijentu</label
          ><input pInputText type="datetime-local" formControlName="reminder_patient_at" />
        </div>
        <div class="form-field full">
          <p-button
            type="submit"
            label="Zakazi termin"
            icon="pi pi-calendar-plus"
            [disabled]="form.invalid"
          />
        </div></form
    ></p-card>`,
})
export class PatientAppointmentCreatePage {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PatientService);
  private companyService = inject(CompanyService);
  id = this.route.snapshot.paramMap.get('id')!;
  types = ['checkup', 'intervention', 'control'];
  staffOptions = signal<StaffOption[]>([]);
  staffLoading = signal(false);
  staffError = signal<string | null>(null);
  form = this.fb.nonNullable.group({
    starts_at: ['', Validators.required],
    ends_at: [''],
    type: ['checkup', Validators.required],
    assigned_user_id: this.fb.control<number | null>(null),
    notes: [''],
    reminder_staff_at: [''],
    reminder_patient_at: [''],
  });
  constructor() {
    this.loadStaff();
  }
  save() {
    const v = this.form.getRawValue();
    this.service
      .createAppointment(this.id, { ...v, assigned_user_id: v.assigned_user_id ?? null })
      .subscribe(() => this.router.navigate(['/patients', this.id]));
  }
  private loadStaff() {
    this.staffLoading.set(true);
    this.staffError.set(null);
    this.companyService.team().subscribe({
      next: (users) => {
        this.staffOptions.set(
          users
            .filter((user) => user.role === 'dentist')
            .map((user) => ({ label: this.staffLabel(user), value: user.id })),
        );
        this.staffLoading.set(false);
      },
      error: () => {
        this.staffOptions.set([]);
        this.staffError.set('Staff members could not be loaded.');
        this.staffLoading.set(false);
      },
    });
  }
  private staffLabel(user: User): string {
    return user.full_name || user.name || user.email;
  }
}
