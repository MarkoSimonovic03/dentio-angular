import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TabsModule } from 'primeng/tabs';
import { MessageService } from 'primeng/api';
import { Patient } from '../../core/models/dentio.models';
import { PatientService } from '../../core/services/patient.service';

@Component({
  imports: [DatePipe, RouterLink, ButtonModule, CardModule, TableModule, TagModule, TabsModule],
  template: `
    @if (patient()) {
      <div class="page-title">
        <div>
          <h1>{{ patient()!.full_name }}</h1>
          <div class="muted">{{ patient()!.phone || '-' }} | {{ patient()!.email || '-' }}</div>
        </div>
        <div class="actions">
          <p-button
            label="Izmeni"
            icon="pi pi-pencil"
            [routerLink]="['/patients', patient()!.id, 'edit']"
          />
          <p-button
            label="Status"
            icon="pi pi-flag"
            severity="secondary"
            [outlined]="true"
            [routerLink]="['/patients', patient()!.id, 'status', 'edit']"
          />
        </div>
      </div>
      <section class="grid-3">
        <p-card styleClass="metric-card" header="Status"
          ><p-tag [value]="patient()!.manual_status" />
          <p class="muted">{{ patient()!.manual_status_reason || 'Bez napomene' }}</p></p-card
        >
        <p-card styleClass="metric-card" header="Dugovanje"
          ><div class="metric">
            {{ money(patient()!.financials?.outstanding_amount || 0) }}
          </div></p-card
        >
        <p-card styleClass="metric-card" header="Aktivne stavke"
          ><div class="metric">{{ patient()!.open_tasks_count || 0 }}</div></p-card
        >
      </section>
      <section class="grid-3 section">
        <p-card header="Novi termin"
          ><p-button
            label="Zakazi termin"
            icon="pi pi-calendar-plus"
            [routerLink]="['/patients', patient()!.id, 'appointments', 'create']"
        /></p-card>
        <p-card header="Nova intervencija"
          ><p-button
            label="Unesi intervenciju"
            icon="pi pi-briefcase"
            [routerLink]="['/patients', patient()!.id, 'interventions', 'create']"
        /></p-card>
        <p-card header="Aktivna stavka"
          ><p-button
            label="Dodaj task"
            icon="pi pi-check-square"
            [routerLink]="['/patients', patient()!.id, 'tasks', 'create']"
        /></p-card>
      </section>
      <p-tabs value="0" class="section">
        <p-tablist
          ><p-tab value="0">Termini</p-tab><p-tab value="1">Intervencije</p-tab
          ><p-tab value="2">Taskovi</p-tab><p-tab value="3">Status istorija</p-tab></p-tablist
        >
        <p-tabpanels>
          <p-tabpanel value="0"
            ><p-table [value]="patient()!.appointments || []"
              ><ng-template #header
                ><tr>
                  <th>Vreme</th>
                  <th>Tip</th>
                  <th>Status</th>
                  <th>Lekar</th>
                </tr></ng-template
              ><ng-template #body let-a
                ><tr>
                  <td>{{ a.starts_at | date: 'dd.MM.yyyy HH:mm' }}</td>
                  <td>{{ a.type }}</td>
                  <td><p-tag [value]="a.status" /></td>
                  <td>{{ a.assigned_to?.full_name || '-' }}</td>
                </tr></ng-template
              ><ng-template #emptymessage
                ><tr>
                  <td colspan="4">Nema termina.</td>
                </tr></ng-template
              ></p-table
            ></p-tabpanel
          >
          <p-tabpanel value="1"
            ><p-table [value]="patient()!.interventions || []"
              ><ng-template #header
                ><tr>
                  <th>Datum</th>
                  <th>Naziv</th>
                  <th>Lekar</th>
                  <th>Cena</th>
                  <th>Placeno</th>
                </tr></ng-template
              ><ng-template #body let-i
                ><tr>
                  <td>{{ i.intervention_date | date: 'dd.MM.yyyy' }}</td>
                  <td>{{ i.title }}</td>
                  <td>{{ i.performed_by?.full_name || '-' }}</td>
                  <td>{{ money(i.total_cost) }}</td>
                  <td>{{ money(i.paid_amount) }}</td>
                </tr></ng-template
              ><ng-template #emptymessage
                ><tr>
                  <td colspan="5">Nema intervencija.</td>
                </tr></ng-template
              ></p-table
            ></p-tabpanel
          >
          <p-tabpanel value="2"
            ><p-table [value]="patient()!.tasks || []"
              ><ng-template #header
                ><tr>
                  <th>Opis</th>
                  <th>Rok</th>
                  <th>Status</th>
                  <th>Dodeljeno</th>
                  <th></th></tr></ng-template
              ><ng-template #body let-t
                ><tr>
                  <td>{{ t.description }}</td>
                  <td>{{ t.due_date | date: 'dd.MM.yyyy' }}</td>
                  <td>
                    <p-tag
                      [value]="t.status"
                      [severity]="t.status === 'open' ? 'warn' : 'success'"
                    />
                  </td>
                  <td>{{ t.assigned_to?.full_name || '-' }}</td>
                  <td>
                    @if (t.status === 'open') {
                      <p-button
                        label="Zavrseno"
                        size="small"
                        severity="secondary"
                        (onClick)="complete(t.id)"
                      />
                    }
                  </td></tr></ng-template
              ><ng-template #emptymessage
                ><tr>
                  <td colspan="5">Nema aktivnih stavki.</td>
                </tr></ng-template
              ></p-table
            ></p-tabpanel
          >
          <p-tabpanel value="3"
            ><p-table [value]="patient()!.status_logs || []"
              ><ng-template #header
                ><tr>
                  <th>Prethodni</th>
                  <th>Novi</th>
                  <th>Razlog</th>
                  <th>Korisnik</th>
                </tr></ng-template
              ><ng-template #body let-s
                ><tr>
                  <td>{{ s.previous_status || '-' }}</td>
                  <td><p-tag [value]="s.new_status" /></td>
                  <td>{{ s.reason || '-' }}</td>
                  <td>{{ s.changed_by?.full_name || '-' }}</td>
                </tr></ng-template
              ><ng-template #emptymessage
                ><tr>
                  <td colspan="4">Nema istorije statusa.</td>
                </tr></ng-template
              ></p-table
            ></p-tabpanel
          >
        </p-tabpanels>
      </p-tabs>
    }
  `,
})
export class PatientDetailPage {
  private route = inject(ActivatedRoute);
  private service = inject(PatientService);
  private messages = inject(MessageService);
  patient = signal<Patient | null>(null);
  id = this.route.snapshot.paramMap.get('id')!;
  constructor() {
    this.load();
  }
  load(): void {
    this.service.get(this.id).subscribe((p) => this.patient.set(p));
  }
  complete(taskId: number): void {
    this.service.completeTask(this.id, taskId).subscribe(() => {
      this.messages.add({ severity: 'success', summary: 'Task zavrsen' });
      this.load();
    });
  }
  money(value: number): string {
    return `${Number(value || 0).toFixed(2)} RSD`;
  }
}
