import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { Invite, InviteStatus, User } from '../../../core/models/dentio.models';
import { displayLabel, inviteStatusLabels, roleLabels } from '../../../core/utils/display-labels';
import { TeamService } from '../services/team.service';

@Component({
  selector: 'app-team-invites-component',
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
  templateUrl: './team-invites-component.html',
  styleUrl: './team-invites-component.scss',
})
export class TeamInvitesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(TeamService);
  private messages = inject(MessageService);
  staff = signal<User[]>([]);
  invites = signal<Invite[]>([]);
  invitesLoading = signal(false);
  roles = [
    { label: 'Stomatolog', value: 'dentist' },
    { label: 'Medicinska sestra', value: 'nurse' },
  ];
  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    role: ['dentist' as 'dentist' | 'nurse', Validators.required],
  });
  ngOnInit(): void {
    this.fetchTeamData();
  }

  fetchTeamData() {
    this.service.team().subscribe((v) => this.staff.set(v));
    this.fetchTeamInvites();
  }

  fetchTeamInvites() {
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
  sendTeamInvite() {
    if (this.form.invalid) return;
    this.service.invite(this.form.getRawValue()).subscribe(() => {
      this.messages.add({ severity: 'success', summary: 'Pozivnica poslata' });
      this.form.reset({ email: '', role: 'dentist' });
      this.fetchTeamInvites();
    });
  }
  statusLabel(status: InviteStatus | undefined): string {
    return displayLabel(inviteStatusLabels, status ?? 'pending');
  }
  roleLabel(role: string): string {
    return displayLabel(roleLabels, role);
  }
  statusSeverity(status: InviteStatus | undefined): 'success' | 'warn' | 'danger' {
    if (status === 'accepted') return 'success';
    if (status === 'expired') return 'danger';
    return 'warn';
  }
}
