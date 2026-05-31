import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { UserService } from '../../../core/services/user.service';
import { RoleService } from '../../../core/services/role.service';
import { Role } from '../../../core/models/api-response.model';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatCardModule, MatInputModule, MatFormFieldModule,
    MatButtonModule, MatSelectModule, MatIconModule,
    MatProgressBarModule, MatSnackBarModule, MatCheckboxModule,
  ],
  styles: [`
    .form-container { max-width: 700px; margin: 0 auto; }
    .form-card { padding: 24px; }
    h2 { margin: 0 0 24px; color: #1a1a2e; }
    .full-width { width: 100%; }
    .half-width { width: calc(50% - 8px); }
    .form-row { display: flex; gap: 16px; }
    .actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 24px; }
  `],
  template: `
    <div class="form-container">
      <mat-card class="form-card">
        <h2>{{ isEdit() ? 'Edit User' : 'Create User' }}</h2>
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-row">
            <mat-form-field appearance="outline" class="half-width">
              <mat-label>First Name</mat-label>
              <input matInput formControlName="firstName" />
            </mat-form-field>
            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Last Name</mat-label>
              <input matInput formControlName="lastName" />
            </mat-form-field>
          </div>
          <div class="form-row">
            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Email</mat-label>
              <input matInput formControlName="email" type="email" />
            </mat-form-field>
            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Username</mat-label>
              <input matInput formControlName="username" />
            </mat-form-field>
          </div>
          <div class="form-row">
            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Phone</mat-label>
              <input matInput formControlName="phone" />
            </mat-form-field>
            @if (!isEdit()) {
              <mat-form-field appearance="outline" class="half-width">
                <mat-label>Password</mat-label>
                <input matInput formControlName="password" type="password" />
              </mat-form-field>
            }
          </div>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Roles</mat-label>
            <mat-select formControlName="roleIds" multiple>
              @for (role of roles(); track role.id) {
                <mat-option [value]="role.id">{{ role.name }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          @if (saving()) {
            <mat-progress-bar mode="indeterminate"></mat-progress-bar>
          }

          <div class="actions">
            <a mat-button routerLink="/users">Cancel</a>
            <button mat-raised-button color="primary" [disabled]="form.invalid || saving()">
              {{ isEdit() ? 'Update' : 'Create' }}
            </button>
          </div>
        </form>
      </mat-card>
    </div>
  `,
})
export class UserFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserService);
  private roleService = inject(RoleService);
  private snack = inject(MatSnackBar);

  isEdit = signal(false);
  userId = signal<string | null>(null);
  roles = signal<Role[]>([]);
  saving = signal(false);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    username: ['', [Validators.required, Validators.minLength(3)]],
    firstName: [''],
    lastName: [''],
    phone: [''],
    password: [''],
    roleIds: [[] as string[]],
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.userId.set(id);
      this.form.get('password')?.clearValidators();
      this.form.get('password')?.updateValueAndValidity();

      this.userService.getUser(id).subscribe({
        next: (res) => {
          const user = res.data as any;
          this.form.patchValue({
            email: user.email,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            roleIds: user.roles?.map((r: any) => r.role.id) || [],
          });
        },
      });
    }

    this.roleService.getRoles(1, 100).subscribe({
      next: (res) => this.roles.set(res.data),
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const data = this.form.value;

    const obs = this.isEdit()
      ? this.userService.updateUser(this.userId()!, data)
      : this.userService.createUser(data as any);

    obs.subscribe({
      next: () => {
        this.snack.open(this.isEdit() ? 'User updated' : 'User created', 'Close', { duration: 3000 });
        this.router.navigate(['/users']);
      },
      error: (err) => {
        this.saving.set(false);
        this.snack.open(err.error?.message || 'Operation failed', 'Close', { duration: 4000 });
      },
    });
  }
}
