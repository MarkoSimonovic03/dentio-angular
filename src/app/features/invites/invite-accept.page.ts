import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { Invite } from '../../core/models/dentio.models';
import { AuthService } from '../../core/services/auth.service';

@Component({
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    MessageModule,
  ],
  template: `<div class="login-page">
    <p-card class="login-card" header="Prihvati pozivnicu">
      <p class="muted">{{ invite()?.email }}</p>
      @for (message of errors(); track message) {
        <p-message severity="error" [text]="message" />
      }
      <form class="section" [formGroup]="form" (ngSubmit)="accept()">
        <div class="form-field">
          <label>Ime</label><input pInputText formControlName="first_name" />
          @if (showError('first_name')) {
            <small class="error-text">{{ validationMessage('first_name') }}</small>
          }
        </div>
        <div class="form-field section">
          <label>Prezime</label><input pInputText formControlName="last_name" />
          @if (showError('last_name')) {
            <small class="error-text">{{ validationMessage('last_name') }}</small>
          }
        </div>
        <div class="form-field section">
          <label>Telefon</label><input pInputText formControlName="phone" />
        </div>
        @if (invite()?.requires_company) {
          <div class="form-field section">
            <label>Naziv kompanije</label><input pInputText formControlName="company_name" />
            @if (showError('company_name')) {
              <small class="error-text">{{ validationMessage('company_name') }}</small>
            }
          </div>
          <div class="form-field section">
            <label>Adresa kompanije</label><input pInputText formControlName="company_address" />
            @if (showError('company_address')) {
              <small class="error-text">{{ validationMessage('company_address') }}</small>
            }
          </div>
        }
        <div class="form-field section">
          <label>Password</label>
          <p-password
            formControlName="password"
            [feedback]="false"
            styleClass="w-full"
            inputStyleClass="w-full"
          />
          @if (showError('password')) {
            <small class="error-text">{{ validationMessage('password') }}</small>
          }
        </div>
        <div class="form-field section">
          <label>Potvrda passworda</label>
          <p-password
            formControlName="password_confirmation"
            [feedback]="false"
            styleClass="w-full"
            inputStyleClass="w-full"
          />
          @if (showError('password_confirmation')) {
            <small class="error-text">{{ validationMessage('password_confirmation') }}</small>
          }
        </div>
        <p-button
          class="section"
          type="submit"
          label="Kreiraj nalog"
          icon="pi pi-check"
          [loading]="accepting()"
          [disabled]="form.invalid || accepting()"
          styleClass="w-full"
        />
      </form>
    </p-card>
  </div>`,
})
export class InviteAcceptPage {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AuthService);
  token = this.route.snapshot.paramMap.get('token')!;
  invite = signal<Invite | null>(null);
  errors = signal<string[]>([]);
  accepting = signal(false);
  form = this.fb.nonNullable.group(
    {
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      phone: [''],
      password: ['', [Validators.required, Validators.minLength(8)]],
      password_confirmation: ['', Validators.required],
      company_name: [''],
      company_address: [''],
      company_phone: [''],
    },
    { validators: this.passwordsMatchValidator() },
  );

  constructor() {
    this.auth.invite(this.token).subscribe({
      next: (invite) => {
        this.invite.set(invite);
        this.applyCompanyValidators(invite.requires_company === true);
      },
      error: (error) =>
        this.errors.set([error?.error?.message || 'Pozivnica nije validna ili je istekla.']),
    });
  }

  accept(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.accepting()) return;
    this.accepting.set(true);
    this.errors.set([]);
    this.auth.acceptInvite(this.token, this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/login'], { queryParams: { activated: '1' } }),
      error: (error) => {
        this.errors.set(this.responseErrors(error));
        this.accepting.set(false);
      },
    });
  }

  showError(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  validationMessage(controlName: keyof typeof this.form.controls): string {
    const control = this.form.controls[controlName];
    if (control.hasError('required')) return 'Ovo polje je obavezno.';
    if (control.hasError('minlength')) return 'Password mora imati najmanje 8 karaktera.';
    if (control.hasError('passwordMismatch'))
      return 'Potvrda passworda mora biti ista kao password.';
    return 'Vrednost nije validna.';
  }

  private applyCompanyValidators(required: boolean): void {
    const validators = required ? [Validators.required] : [];
    this.form.controls.company_name.setValidators(validators);
    this.form.controls.company_address.setValidators(validators);
    this.form.controls.company_name.updateValueAndValidity();
    this.form.controls.company_address.updateValueAndValidity();
  }

  private passwordsMatchValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const password = control.get('password');
      const confirmation = control.get('password_confirmation');
      if (!password || !confirmation) return null;

      const errors = { ...(confirmation.errors ?? {}) };
      delete errors['passwordMismatch'];

      if (password.value && confirmation.value && password.value !== confirmation.value) {
        confirmation.setErrors({ ...errors, passwordMismatch: true });
      } else {
        confirmation.setErrors(Object.keys(errors).length ? errors : null);
      }

      return null;
    };
  }

  private responseErrors(error: unknown): string[] {
    const fallback = 'Pozivnica je istekla, već iskorišćena ili nije validna.';
    const response = error as { error?: { message?: string; errors?: Record<string, string[]> } };
    const validation = response.error?.errors;
    if (validation && typeof validation === 'object') {
      const messages = Object.values(validation)
        .flat()
        .filter((message): message is string => typeof message === 'string');
      if (messages.length) return messages;
    }

    return [response.error?.message || fallback];
  }
}
