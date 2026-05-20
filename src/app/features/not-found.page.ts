import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
@Component({
  imports: [RouterLink, ButtonModule, CardModule],
  template: `<p-card header="Stranica nije pronadjena"
    ><p>Ruta ne postoji u Angular aplikaciji.</p>
    <p-button label="Nazad" routerLink="/dashboard"
  /></p-card>`,
})
export class NotFoundPage {}
