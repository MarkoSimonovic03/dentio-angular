import { Component, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { MenubarModule } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { AuthStore } from '../core/store/auth.store';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, MenubarModule, ButtonModule, AvatarModule],
  template: `
    <div class="app-shell">
      <header class="app-header">
        <div class="app-header-inner">
          <p-menubar [model]="items()">
            <ng-template #start>
              <div class="app-brand">
                <span class="app-brand-mark">D</span>
                <span>Dentio</span>
              </div>
            </ng-template>
            <ng-template #end>
              <div class="user-area">
                <p-avatar icon="pi pi-user" shape="circle" />
                <span class="user-name">{{ auth.user()?.full_name || auth.user()?.email }}</span>
                <p-button
                  label="Logout"
                  icon="pi pi-sign-out"
                  severity="secondary"
                  [outlined]="true"
                  (onClick)="auth.logout()"
                />
              </div>
            </ng-template>
          </p-menubar>
        </div>
      </header>
      <main class="app-main">
        <router-outlet />
      </main>
    </div>
  `,
})
export class AppLayoutComponent {
  auth = inject(AuthStore);

  items = computed<MenuItem[]>(() => {
    if (this.auth.isPlatformAdmin()) {
      return [{ label: 'Platform Admin', icon: 'pi pi-building', routerLink: '/admin/dashboard' }];
    }
    return [
      { label: 'Dashboard', icon: 'pi pi-home', routerLink: '/dashboard' },
      { label: 'Pacijenti', icon: 'pi pi-users', routerLink: '/patients' },
      {
        label: 'Tim i invite',
        icon: 'pi pi-send',
        routerLink: '/team/invites',
        visible: this.auth.role() === 'company_admin',
      },
    ];
  });
}
