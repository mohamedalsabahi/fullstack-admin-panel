import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RoleService } from '../../../core/services/role.service';
import { Role } from '../../../core/models/api-response.model';

@Component({
  selector: 'app-role-list',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    MatTableModule, MatButtonModule, MatIconModule, MatChipsModule,
    MatPaginatorModule, MatSnackBarModule, MatTooltipModule, MatProgressBarModule,
  ],
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .page-header h2 { margin: 0; color: #1a1a2e; }
    table { width: 100%; }
  `],
  template: `
    <div class="page-header">
      <h2>Roles & Permissions</h2>
      <button mat-raised-button color="primary" routerLink="/roles/create">
        <mat-icon>add</mat-icon> Create Role
      </button>
    </div>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    <div style="background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,0.08)">
      <table mat-table [dataSource]="roles()">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Name</th>
          <td mat-cell *matCellDef="let role">
            <strong>{{ role.name }}</strong>
            @if (role.description) {<br/><small style="color:#888">{{ role.description }}</small>}
          </td>
        </ng-container>

        <ng-container matColumnDef="permissions">
          <th mat-header-cell *matHeaderCellDef>Permissions</th>
          <td mat-cell *matCellDef="let role">
            @if (role.permissions?.length) {
              <mat-chip>{{ role.permissions.length }} permissions</mat-chip>
            } @else {
              <span style="color:#888">None</span>
            }
          </td>
        </ng-container>

        <ng-container matColumnDef="users">
          <th mat-header-cell *matHeaderCellDef>Users</th>
          <td mat-cell *matCellDef="let role">
            {{ role._count?.users || 0 }}
          </td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef style="text-align:right">Actions</th>
          <td mat-cell *matCellDef="let role" style="text-align:right">
            <a mat-icon-button [routerLink]="['/roles/edit', role.id]" matTooltip="Edit">
              <mat-icon>edit</mat-icon>
            </a>
            <button mat-icon-button color="warn" (click)="confirmDelete(role)" matTooltip="Delete">
              <mat-icon>delete</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
      </table>
      <mat-paginator [length]="total()" [pageSize]="20" [pageIndex]="0" (page)="onPage($event)" showFirstLastButtons />
    </div>
  `,
})
export class RoleListComponent implements OnInit {
  private roleService = inject(RoleService);
  private snack = inject(MatSnackBar);

  roles = signal<Role[]>([]);
  total = signal(0);
  loading = signal(false);
  displayedColumns = ['name', 'permissions', 'users', 'actions'];

  ngOnInit() {
    this.loadRoles();
  }

  loadRoles() {
    this.loading.set(true);
    this.roleService.getRoles(1, 100).subscribe({
      next: (res) => {
        this.roles.set(res.data);
        this.total.set(res.pagination.total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onPage(_e: PageEvent) {}

  confirmDelete(role: Role) {
    if (!confirm(`Delete role "${role.name}"?`)) return;
    this.roleService.deleteRole(role.id).subscribe({
      next: () => {
        this.snack.open('Role deleted', 'Close', { duration: 3000 });
        this.loadRoles();
      },
      error: (err) => this.snack.open(err.error?.message || 'Delete failed', 'Close', { duration: 4000 }),
    });
  }
}
