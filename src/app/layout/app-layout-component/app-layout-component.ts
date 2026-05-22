import { Component, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { MenubarModule } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { AuthStore } from '../../core/store/auth.store';

@Component({
  selector: 'app-app-layout-component',
  imports: [RouterOutlet, MenubarModule, ButtonModule, AvatarModule],
  templateUrl: './app-layout-component.html',
  styleUrl: './app-layout-component.scss',
})
export class AppLayoutComponent {
  auth = inject(AuthStore);

  items = computed<MenuItem[]>(() => {
    if (this.auth.isPlatformAdmin()) {
      return [{ label: 'Superadmin', icon: 'pi pi-building', routerLink: '/admin/dashboard' }];
    }
    if (this.auth.isPatient()) {
      return [{ label: 'Moj portal', icon: 'pi pi-id-card', routerLink: '/patient-portal' }];
    }
    return [
      { label: 'Kontrolna tabla', icon: 'pi pi-home', routerLink: '/dashboard' },
      { label: 'Pacijenti', icon: 'pi pi-users', routerLink: '/patients' },
      {
        label: 'Tim i pozivnice',
        icon: 'pi pi-send',
        routerLink: '/team/invites',
        visible: this.auth.role() === 'company_admin',
      },
    ];
  });
}
