import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { RoleService } from '../../../core/services/role.service';
import { Permission, Role } from '../../../core/models/api-response.model';

@Component({
  selector: 'app-role-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatCardModule, MatInputModule, MatFormFieldModule,
    MatButtonModule, MatCheckboxModule, MatIconModule,
    MatProgressBarModule, MatSnackBarModule, MatDividerModule,
  ],
  styles: [`
    .form-container { max-width: 700px; margin: 0 auto; }
    .form-card { padding: 24px; }
    h2 { margin: 0 0 24px; color: #1a1a2e; }
    .full-width { width: 100%; }
    .actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 24px; }
    .perm-group { margin: 16px 0; }
    .perm-group h4 { margin: 0 0 8px; color: #6c63ff; font-size: 14px; text-transform: uppercase; }
    .perm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 4px; }
    .perm-item { display: flex; align-items: center; gap: 8px; }
  `],
  template: `
    <div class="form-container">
      <mat-card class="form-card">
        <h2>{{ isEdit() ? 'Edit Role' : 'Create Role' }}</h2>
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Role Name</mat-label>
            <input matInput formControlName="name" />
          </mat-form-field>
          <mat-form-field appearance="outline" class="full-width" style="margin-top:12px">
            <mat-label>Description</mat-label>
            <input matInput formControlName="description" />
          </mat-form-field>

          <h3 style="margin: 24px 0 12px; color: #1a1a2e;">Permissions</h3>
          @for (groupName of permissionGroups(); track groupName) {
            <div class="perm-group">
              <h4>{{ groupName }}</h4>
              <div class="perm-grid">
                @for (perm of getGroupPermissions(groupName); track perm.id) {
                  <div class="perm-item">
                    <mat-checkbox
                      [checked]="isPermissionSelected(perm.id)"
                      (change)="togglePermission(perm.id, $event.checked)">
                      {{ perm.name }}
                    </mat-checkbox>
                  </div>
                }
              </div>
            </div>
          }

          @if (saving()) {
            <mat-progress-bar mode="indeterminate"></mat-progress-bar>
          }

          <div class="actions">
            <a mat-button routerLink="/roles">Cancel</a>
            <button mat-raised-button color="primary" [disabled]="form.invalid || saving()">
              {{ isEdit() ? 'Update' : 'Create' }}
            </button>
          </div>
        </form>
      </mat-card>
    </div>
  `,
})
export class RoleFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private roleService = inject(RoleService);
  private snack = inject(MatSnackBar);

  isEdit = signal(false);
  roleId = signal<string | null>(null);
  allPermissions = signal<Permission[]>([]);
  selectedPermissions = signal<Set<string>>(new Set());
  permissionGroups = signal<string[]>([]);
  saving = signal(false);

  form = this.fb.group({
    name: ['', Validators.required],
    description: [''],
  });

  ngOnInit() {
    this.roleService.getAllPermissions().subscribe({
      next: (res) => {
        this.allPermissions.set(res.data);
        const groups = [...new Set(res.data.map((p) => p.group))];
        this.permissionGroups.set(groups);
      },
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.roleId.set(id);
      this.roleService.getRole(id).subscribe({
        next: (res) => {
          const role = res.data;
          this.form.patchValue({ name: role.name, description: role.description });
          const permIds = new Set(role.permissions?.map((p: any) => p.permission.id) || []);
          this.selectedPermissions.set(permIds);
        },
      });
    }
  }

  getGroupPermissions(group: string) {
    return this.allPermissions().filter((p) => p.group === group);
  }

  isPermissionSelected(id: string) {
    return this.selectedPermissions().has(id);
  }

  togglePermission(id: string, checked: boolean) {
    const perms = new Set(this.selectedPermissions());
    if (checked) perms.add(id);
    else perms.delete(id);
    this.selectedPermissions.set(perms);
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const data = {
      ...this.form.value,
      permissionIds: [...this.selectedPermissions()],
    };

    const obs = this.isEdit()
      ? this.roleService.updateRole(this.roleId()!, data)
      : this.roleService.createRole(data);

    obs.subscribe({
      next: () => {
        this.snack.open(this.isEdit() ? 'Role updated' : 'Role created', 'Close', { duration: 3000 });
        this.router.navigate(['/roles']);
      },
      error: (err) => {
        this.saving.set(false);
        this.snack.open(err.error?.message || 'Operation failed', 'Close', { duration: 4000 });
      },
    });
  }
}
