import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatInputModule, MatFormFieldModule,
    MatButtonModule, MatProgressBarModule, MatSnackBarModule,
  ],
  styles: [`
    :host { display: flex; justify-content: center; align-items: center; height: 100vh; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); }
    mat-card { width: 400px; max-width: 90vw; padding: 32px; }
    h2 { text-align: center; margin-bottom: 24px; color: #1a1a2e; }
    .full-width { width: 100%; }
    .login-btn { margin-top: 16px; height: 48px; font-size: 16px; }
  `],
  template: `
    <mat-card>
      <h2>Admin Panel</h2>
      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Email</mat-label>
          <input matInput formControlName="email" type="email" placeholder="admin@app.com" />
        </mat-form-field>
        <mat-form-field appearance="outline" class="full-width" style="margin-top: 12px">
          <mat-label>Password</mat-label>
          <input matInput formControlName="password" type="password" />
        </mat-form-field>
        <button mat-raised-button color="primary" class="full-width login-btn" [disabled]="form.invalid || loading()">
          Sign In
        </button>
        @if (loading()) {
          <mat-progress-bar mode="indeterminate" style="margin-top: 12px"></mat-progress-bar>
        }
        <p style="text-align:center; margin-top:16px; color:#888; font-size:13px">
          Default: admin@app.com / admin123
        </p>
      </form>
    </mat-card>
  `,
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private snack = inject(MatSnackBar);

  loading = signal(false);

  form = this.fb.group({
    email: ['admin@app.com', [Validators.required, Validators.email]],
    password: ['admin123', Validators.required],
  });

  onSubmit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    const { email, password } = this.form.value;
    this.auth.login(email!, password!).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.snack.open(err.error?.message || 'Login failed', 'Close', { duration: 4000 });
      },
    });
  }
}
