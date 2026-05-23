import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { Company } from '../../../core/models/dentio.models';
import { displayLabel, patientStatusLabels, roleLabels } from '../../../core/utils/display-labels';
import { PlatformAdminService } from '../services/platform-admin.service';
@Component({
  selector: 'app-platform-company-detail-component',
  imports: [DatePipe, RouterLink, ButtonModule, CardModule, TableModule, TagModule],
  templateUrl: './platform-company-detail-component.html',
  styleUrl: './platform-company-detail-component.scss',
})
export class PlatformCompanyDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private service = inject(PlatformAdminService);
  company = signal<Company | null>(null);
  loading = signal(true);
  ngOnInit(): void {
    this.fetchCompanyDetails();
  }

  fetchCompanyDetails(): void {
    this.service
      .company(this.route.snapshot.paramMap.get('id')!)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe((c) => this.company.set(c));
  }
  roleLabel(role: string): string {
    return displayLabel(roleLabels, role);
  }
  patientStatusLabel(status: string): string {
    return displayLabel(patientStatusLabels, status);
  }
}
