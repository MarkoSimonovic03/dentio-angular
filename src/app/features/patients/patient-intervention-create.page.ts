import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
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
    InputNumberModule,
    TextareaModule,
    SelectModule,
  ],
  template: `<div class="page-title">
      <h1>Unesi intervenciju</h1>
      <p-button
        label="Nazad"
        severity="secondary"
        [outlined]="true"
        [routerLink]="['/patients', id]"
      />
    </div>
    <p-card
      ><form class="form-grid" [formGroup]="form" (ngSubmit)="save()">
        <div class="form-field full">
          <label>Naziv intervencije</label><input pInputText formControlName="title" />
        </div>
        <div class="form-field">
          <label>Datum</label><input pInputText type="date" formControlName="intervention_date" />
        </div>
        <div class="form-field">
          <label>Performed by</label
          ><p-select
            formControlName="performed_by_user_id"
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
          <label>Opis uradjenog</label
          ><textarea pTextarea rows="4" formControlName="description"></textarea>
        </div>
        <div class="form-field full">
          <label>Sledeci korak</label
          ><textarea pTextarea rows="3" formControlName="next_step"></textarea>
        </div>
        <div class="form-field">
          <label>Cena intervencije</label
          ><p-inputNumber formControlName="total_cost" mode="decimal" [min]="0" />
        </div>
        <div class="form-field">
          <label>Placeno</label
          ><p-inputNumber formControlName="paid_amount" mode="decimal" [min]="0" />
        </div>
        <div class="form-field">
          <label>Rok za naredni korak</label
          ><input pInputText type="date" formControlName="task_due_date" />
        </div>
        <div class="form-field full">
          <p-button
            type="submit"
            label="Sacuvaj intervenciju"
            icon="pi pi-save"
            [disabled]="form.invalid"
          />
        </div></form
    ></p-card>`,
})
export class PatientInterventionCreatePage {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PatientService);
  private companyService = inject(CompanyService);
  id = this.route.snapshot.paramMap.get('id')!;
  today = new Date().toISOString().slice(0, 10);
  staffOptions = signal<StaffOption[]>([]);
  staffLoading = signal(false);
  staffError = signal<string | null>(null);
  form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    intervention_date: [this.today, Validators.required],
    performed_by_user_id: this.fb.control<number | null>(null),
    description: [''],
    next_step: [''],
    total_cost: [0],
    paid_amount: [0],
    task_due_date: [''],
  });
  constructor() {
    this.loadStaff();
  }
  save() {
    const v = this.form.getRawValue();
    this.service
      .createIntervention(this.id, { ...v, performed_by_user_id: v.performed_by_user_id ?? null })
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
