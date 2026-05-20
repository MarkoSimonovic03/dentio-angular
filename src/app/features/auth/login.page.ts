import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { AuthStore } from '../../core/store/auth.store';

@Component({
  selector: 'app-login-page',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    MessageModule,
  ],
  template: `
    <div class="login-page">
      <p-card class="login-card">
        <ng-template #title>Login</ng-template>
        <ng-template #subtitle>Dentio Angular frontend za Laravel API</ng-template>
        @if (success()) {
          <p-message severity="success" [text]="success()" />
        }
        @if (error()) {
          <p-message severity="error" [text]="error()" />
        }
        <form class="section" [formGroup]="form" (ngSubmit)="submit()">
          <div class="form-field">
            <label>Email</label>
            <input pInputText type="email" formControlName="email" autocomplete="email" />
          </div>
          <div class="form-field section">
            <label>Password</label>
            <p-password
              formControlName="password"
              [feedback]="false"
              [toggleMask]="true"
              styleClass="w-full"
              inputStyleClass="w-full"
            />
          </div>
          <p-button
            class="section"
            type="submit"
            label="Login"
            icon="pi pi-sign-in"
            [loading]="loading()"
            [disabled]="form.invalid"
            styleClass="w-full"
          />
        </form>
      </p-card>
    </div>
  `,
})
export class LoginPage {
  private fb = inject(FormBuilder);
  private auth = inject(AuthStore);
  private route = inject(ActivatedRoute);
  loading = signal(false);
  error = signal('');
  success = signal(
    this.route.snapshot.queryParamMap.get('activated') === '1'
      ? 'Nalog je uspešno aktiviran. Možete se prijaviti.'
      : '',
  );

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');
    this.success.set('');
    this.auth.login(this.form.controls.email.value, this.form.controls.password.value).subscribe({
      error: (err) => {
        this.error.set(err?.error?.message || 'Login nije uspeo. Proveri backend i kredencijale.');
        this.loading.set(false);
      },
    });
  }
}
