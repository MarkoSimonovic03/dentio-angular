import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { Company } from '../../../core/models/dentio.models';
import { PlatformAdminService } from '../services/platform-admin.service';
@Component({
  selector: 'app-platform-dashboard-component',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    CardModule,
    InputTextModule,
    TableModule,
    TagModule,
  ],
  templateUrl: './platform-dashboard-component.html',
  styleUrl: './platform-dashboard-component.scss',
})
export class PlatformDashboardComponent implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(PlatformAdminService);
  protected readonly String = String;
  summary = signal<Record<string, number>>({});
  companies = signal<Company[]>([]);
  searchForm = this.fb.nonNullable.group({ search: '' });
  inviteForm = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email]] });
  ngOnInit(): void {
    this.fetchPlatformDashboardData();
  }

  fetchPlatformDashboardData() {
    this.service.dashboard(this.searchForm.controls.search.value).subscribe((res) => {
      this.summary.set(res.summary || {});
      const c: any = res.companies;
      this.companies.set(Array.isArray(c) ? c : c?.data || []);
    });
  }
  sendCompanyOwnerInvite() {
    if (this.inviteForm.invalid) return;
    this.service
      .inviteOwner(this.inviteForm.controls.email.value)
      .subscribe(() => this.inviteForm.reset({ email: '' }));
  }
}
