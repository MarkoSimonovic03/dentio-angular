import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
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
        this.error.set(err?.error?.message || 'Prijava nije uspela. Proverite podatke.');
        this.loading.set(false);
      },
    });
  }
}
