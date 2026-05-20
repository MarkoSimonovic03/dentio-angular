import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { Invite, InviteStatus, User } from '../../core/models/dentio.models';
import { CompanyService } from '../../core/services/company.service';

@Component({
  imports: [
    DatePipe,
    ReactiveFormsModule,
    ButtonModule,
    CardModule,
    InputTextModule,
    SelectModule,
    TableModule,
    TagModule,
  ],
  template: `<div class="page-title"><h1>Tim i invite</h1></div>
    <section class="grid-2">
      <p-card header="Posalji invite"
        ><form class="form-grid" [formGroup]="form" (ngSubmit)="send()">
          <div class="form-field full">
            <label>Email</label><input pInputText type="email" formControlName="email" />
          </div>
          <div class="form-field full">
            <label>Uloga</label
            ><p-select
              [options]="roles"
              optionLabel="label"
              optionValue="value"
              formControlName="role"
            />
          </div>
          <div class="form-field full">
            <p-button
              type="submit"
              label="Posalji pozivnicu"
              icon="pi pi-send"
              [disabled]="form.invalid"
            />
          </div></form></p-card
      ><p-card header="Osoblje kompanije"
        ><p-table [value]="staff()"
          ><ng-template #header
            ><tr>
              <th>Ime</th>
              <th>Email</th>
              <th>Telefon</th>
              <th>Uloga</th>
            </tr></ng-template
          ><ng-template #body let-m
            ><tr>
              <td>{{ m.full_name }}</td>
              <td>{{ m.email }}</td>
              <td>{{ m.phone || '-' }}</td>
              <td>{{ m.role }}</td>
            </tr></ng-template
          ><ng-template #emptymessage
            ><tr>
              <td colspan="4">Nema unetog osoblja.</td>
            </tr></ng-template
          ></p-table
        ></p-card
      >
    </section>
    <p-card class="section" header="Poslate pozivnice"
      ><p-table [value]="invites()" [loading]="invitesLoading()"
        ><ng-template #header
          ><tr>
            <th>Email</th>
            <th>Uloga</th>
            <th>Status</th>
            <th>Istice</th>
            <th>Kreirano</th>
          </tr></ng-template
        ><ng-template #body let-invite
          ><tr>
            <td>{{ invite.email }}</td>
            <td>{{ invite.role }}</td>
            <td>
              <p-tag
                [value]="statusLabel(invite.status)"
                [severity]="statusSeverity(invite.status)"
              />
            </td>
            <td>{{ invite.expires_at ? (invite.expires_at | date: 'dd.MM.yyyy HH:mm') : '-' }}</td>
            <td>{{ invite.created_at ? (invite.created_at | date: 'dd.MM.yyyy HH:mm') : '-' }}</td>
          </tr></ng-template
        ><ng-template #emptymessage
          ><tr>
            <td colspan="5">Nema poslatih pozivnica.</td>
          </tr></ng-template
        ></p-table
      ></p-card
    >`,
})
export class TeamInvitesPage {
  private fb = inject(FormBuilder);
  private service = inject(CompanyService);
  private messages = inject(MessageService);
  staff = signal<User[]>([]);
  invites = signal<Invite[]>([]);
  invitesLoading = signal(false);
  roles = [
    { label: 'Stomatolog', value: 'dentist' },
    { label: 'Sestra', value: 'nurse' },
  ];
  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    role: ['dentist' as 'dentist' | 'nurse', Validators.required],
  });
  constructor() {
    this.load();
  }
  load() {
    this.service.team().subscribe((v) => this.staff.set(v));
    this.loadInvites();
  }
  loadInvites() {
    this.invitesLoading.set(true);
    this.service.invites().subscribe({
      next: (v) => {
        this.invites.set(v);
        this.invitesLoading.set(false);
      },
      error: () => {
        this.invites.set([]);
        this.invitesLoading.set(false);
      },
    });
  }
  send() {
    if (this.form.invalid) return;
    this.service.invite(this.form.getRawValue()).subscribe(() => {
      this.messages.add({ severity: 'success', summary: 'Pozivnica poslata' });
      this.form.reset({ email: '', role: 'dentist' });
      this.loadInvites();
    });
  }
  statusLabel(status: InviteStatus | undefined): string {
    if (status === 'accepted') return 'Prihvaceno';
    if (status === 'expired') return 'Isteklo';
    return 'Ceka odgovor';
  }
  statusSeverity(status: InviteStatus | undefined): 'success' | 'warn' | 'danger' {
    if (status === 'accepted') return 'success';
    if (status === 'expired') return 'danger';
    return 'warn';
  }
}
