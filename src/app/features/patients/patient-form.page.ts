import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { User } from '../../core/models/dentio.models';
import { CompanyService } from '../../core/services/company.service';
import { PatientService } from '../../core/services/patient.service';

interface DentistOption {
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
  template: `
    <div class="page-title">
      <h1>{{ id() ? 'Izmeni pacijenta' : 'Novi pacijent' }}</h1>
      <p-button
        label="Nazad"
        icon="pi pi-arrow-left"
        severity="secondary"
        [outlined]="true"
        routerLink="/patients"
      />
    </div>
    <p-card header="Podaci o pacijentu">
      <form class="form-grid" [formGroup]="form" (ngSubmit)="save()">
        <div class="form-field">
          <label>Ime</label><input pInputText formControlName="first_name" />
        </div>
        <div class="form-field">
          <label>Prezime</label><input pInputText formControlName="last_name" />
        </div>
        <div class="form-field">
          <label>Telefon</label><input pInputText formControlName="phone" />
        </div>
        <div class="form-field">
          <label>Email</label><input pInputText type="email" formControlName="email" />
        </div>
        <div class="form-field full">
          <label>Adresa</label><input pInputText formControlName="address" />
        </div>
        <div class="form-field full">
          <label>Primary dentist</label>
          <p-select
            formControlName="primary_dentist_id"
            [options]="dentists()"
            optionLabel="label"
            optionValue="value"
            placeholder="Select primary dentist"
            [showClear]="true"
            [loading]="dentistsLoading()"
            [disabled]="dentistsLoading() || !!dentistsError()"
          />
          @if (dentistsError()) {
            <small class="error-text">{{ dentistsError() }}</small>
          }
        </div>
        <div class="form-field full">
          <label>Napomena</label><textarea pTextarea rows="5" formControlName="notes"></textarea>
        </div>
        <div class="form-field full">
          <p-button
            type="submit"
            label="Sacuvaj"
            icon="pi pi-save"
            [disabled]="form.invalid"
            [loading]="saving()"
          />
        </div>
      </form>
    </p-card>
  `,
})
export class PatientFormPage {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PatientService);
  private companyService = inject(CompanyService);
  private messages = inject(MessageService);
  id = signal<string | null>(this.route.snapshot.paramMap.get('id'));
  saving = signal(false);
  dentistsLoading = signal(false);
  dentistsError = signal<string | null>(null);
  dentists = signal<DentistOption[]>([]);
  form = this.fb.nonNullable.group({
    first_name: ['', Validators.required],
    last_name: ['', Validators.required],
    phone: ['', Validators.required],
    email: [''],
    address: ['', Validators.required],
    primary_dentist_id: this.fb.control<number | null>(null),
    notes: [''],
  });
  constructor() {
    this.loadDentists();
    const id = this.id();
    if (id)
      this.service.get(id).subscribe((p) =>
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
  save(): void {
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
          summary: 'Sacuvano',
          detail: 'Pacijent je sacuvan.',
        });
        this.router.navigate(['/patients', p.id]);
      },
      error: () => this.saving.set(false),
    });
  }
  private loadDentists(): void {
    this.dentistsLoading.set(true);
    this.dentistsError.set(null);
    this.companyService.team().subscribe({
      next: (users) => {
        this.dentists.set(
          users
            .filter((user) => !user.role || user.role === 'dentist')
            .map((user) => ({ label: this.dentistLabel(user), value: user.id })),
        );
        this.dentistsLoading.set(false);
      },
      error: () => {
        this.dentists.set([]);
        this.dentistsError.set('Dentists could not be loaded.');
        this.dentistsLoading.set(false);
      },
    });
  }
  private dentistLabel(user: User): string {
    return user.full_name || user.name || user.email;
  }
}
