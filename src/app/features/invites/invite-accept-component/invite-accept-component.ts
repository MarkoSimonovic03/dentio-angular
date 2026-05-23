import { Component, OnInit, inject, signal } from '@angular/core';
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
import { Invite } from '../../../core/models/dentio.models';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-invite-accept-component',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    MessageModule,
  ],
  templateUrl: './invite-accept-component.html',
  styleUrl: './invite-accept-component.scss',
})
export class InviteAcceptComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AuthService);
  token = this.route.snapshot.paramMap.get('token')!;
  invite = signal<Invite | null>(null);
  errors = signal<string[]>([]);
  accepting = signal(false);
  form = this.buildInviteAcceptForm();

  ngOnInit(): void {
    this.fetchInviteDetails();
  }

  private fetchInviteDetails(): void {
    this.auth.invite(this.token).subscribe({
      next: (invite) => {
        this.invite.set(invite);
        this.rebuildInviteAcceptForm(invite);
      },
      error: (error) =>
        this.errors.set([error?.error?.message || 'Pozivnica nije validna ili je istekla.']),
    });
  }

  acceptInvite(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.accepting()) return;
    this.accepting.set(true);
    this.errors.set([]);
    this.auth.acceptInvite(this.token, this.payload()).subscribe({
      next: () => this.router.navigateByUrl('/login', { state: { accountActivated: true } }),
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
    if (control.hasError('minlength')) return 'Lozinka mora imati najmanje 8 karaktera.';
    if (control.hasError('passwordMismatch')) return 'Potvrda lozinke mora biti ista kao lozinka.';
    return 'Vrednost nije validna.';
  }

  isPatientInvite(): boolean {
    return this.invite()?.role === 'patient';
  }

  private payload(): Record<string, unknown> {
    const raw = this.form.getRawValue();
    if (this.isPatientInvite()) {
      return {
        password: raw.password,
        password_confirmation: raw.password_confirmation,
      };
    }

    return raw;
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

  private rebuildInviteAcceptForm(invite: Invite): void {
    const currentValue = this.form.getRawValue();
    this.form = this.buildInviteAcceptForm(invite);
    this.form.patchValue(currentValue);
  }

  private buildInviteAcceptForm(invite?: Invite) {
    const isPatientInvite = invite?.role === 'patient';
    const requiresCompany = invite?.requires_company === true && !isPatientInvite;
    const personValidators = isPatientInvite ? [] : [Validators.required];
    const companyValidators = requiresCompany ? [Validators.required] : [];
    const passwordsMatchValidator: ValidatorFn = (
      control: AbstractControl,
    ): ValidationErrors | null => {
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

    return this.fb.nonNullable.group(
      {
        first_name: ['', personValidators],
        last_name: ['', personValidators],
        phone: [''],
        password: ['', [Validators.required, Validators.minLength(8)]],
        password_confirmation: ['', Validators.required],
        company_name: ['', companyValidators],
        company_address: ['', companyValidators],
        company_phone: [''],
      },
      { validators: passwordsMatchValidator },
    );
  }
}
