import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { AuthStore } from '../../../core/store/auth.store';

@Component({
  selector: 'app-login-component',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    CardModule,
    InputTextModule,
    PasswordModule,
    MessageModule,
  ],
  templateUrl: './login-component.html',
  styleUrl: './login-component.scss',
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthStore);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  loading = signal(false);
  error = signal('');
  success = signal(
    this.accountActivated() ? 'Nalog je uspešno aktiviran. Možete se prijaviti.' : '',
  );

  form = this.buildLoginForm();

  submitLoginForm(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');
    this.success.set('');
    this.auth.login(this.form.controls.email.value, this.form.controls.password.value).subscribe({
      error: (err) => {
        this.error.set(err?.error?.message || 'Prijava nije uspela. Proverite podatke.');
        this.loading.set(false);
      },
    });
  }

  private accountActivated(): boolean {
    return (
      this.route.snapshot.queryParamMap.get('activated') === '1' ||
      this.router.getCurrentNavigation()?.extras.state?.['accountActivated'] === true
    );
  }

  private buildLoginForm() {
    return this.fb.nonNullable.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }
}
