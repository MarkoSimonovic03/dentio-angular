import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { PatientService } from '../../core/services/patient.service';
import { PatientStatus } from '../../core/models/dentio.models';
@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    CardModule,
    SelectModule,
    TextareaModule,
  ],
  template: `<div class="page-title">
      <h1>Promeni status pacijenta</h1>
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
          <label>Status</label
          ><p-select
            [options]="statuses"
            optionLabel="label"
            optionValue="value"
            formControlName="manual_status"
          />
        </div>
        <div class="form-field full">
          <label>Razlog</label
          ><textarea pTextarea rows="5" formControlName="manual_status_reason"></textarea>
        </div>
        <div class="form-field full">
          <p-button type="submit" label="Sacuvaj status" icon="pi pi-save" />
        </div></form
    ></p-card>`,
})
export class PatientStatusPage {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PatientService);
  id = this.route.snapshot.paramMap.get('id')!;
  statuses = [
    { label: 'active', value: 'active' },
    { label: 'inactive', value: 'inactive' },
    { label: 'transferred', value: 'transferred' },
    { label: 'completed', value: 'completed' },
  ];
  form = this.fb.nonNullable.group({
    manual_status: ['active' as PatientStatus, Validators.required],
    manual_status_reason: [''],
  });
  constructor() {
    this.service.get(this.id).subscribe((p) =>
      this.form.patchValue({
        manual_status: p.manual_status,
        manual_status_reason: p.manual_status_reason ?? '',
      }),
    );
  }
  save() {
    const v = this.form.getRawValue();
    this.service
      .updateStatus(this.id, v.manual_status, v.manual_status_reason)
      .subscribe(() => this.router.navigate(['/patients', this.id]));
  }
}
