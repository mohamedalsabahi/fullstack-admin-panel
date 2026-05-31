import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { UserService } from '../../../core/services/user.service';
import { User } from '../../../core/models/api-response.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule, RouterLink, FormsModule,
    MatTableModule, MatPaginatorModule, MatInputModule, MatFormFieldModule,
    MatButtonModule, MatIconModule, MatChipsModule, MatSlideToggleModule,
    MatDialogModule, MatSnackBarModule, MatTooltipModule, MatProgressBarModule,
  ],
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .page-header h2 { margin: 0; color: #1a1a2e; }
    .search-field { width: 300px; }
    table { width: 100%; }
    .avatar { width: 36px; height: 36px; border-radius: 50%; background: #6c63ff; color: #fff; display: inline-flex; align-items: center; justify-content: center; font-weight: 600; font-size: 14px; }
    .status-active { color: #4caf50; }
    .status-inactive { color: #f44336; }
    mat-chip { font-size: 12px; }
  `],
  template: `
    <div class="page-header">
      <h2>Users</h2>
      <div style="display:flex;gap:12px;align-items:center">
        <mat-form-field appearance="outline" class="search-field" subscriptSizing="dynamic">
          <mat-label>Search</mat-label>
          <input matInput [(ngModel)]="search" (ngModelChange)="onSearch()" placeholder="Search users..." />
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
        <button mat-raised-button color="primary" routerLink="/users/create">
          <mat-icon>add</mat-icon> Add User
        </button>
      </div>
    </div>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    <div style="background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,0.08)">
      <table mat-table [dataSource]="users()">
        <!-- Avatar -->
        <ng-container matColumnDef="avatar">
          <th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let user">
            <div class="avatar">{{ (user.firstName || user.username || '?')[0].toUpperCase() }}</div>
          </td>
        </ng-container>

        <!-- Name -->
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Name</th>
          <td mat-cell *matCellDef="let user">
            <strong>{{ user.firstName }} {{ user.lastName }}</strong>
            <br/><small style="color:#888">{{ user.email }}</small>
          </td>
        </ng-container>

        <!-- Username -->
        <ng-container matColumnDef="username">
          <th mat-header-cell *matHeaderCellDef>Username</th>
          <td mat-cell *matCellDef="let user">{{ user.username }}</td>
        </ng-container>

        <!-- Roles -->
        <ng-container matColumnDef="roles">
          <th mat-header-cell *matHeaderCellDef>Roles</th>
          <td mat-cell *matCellDef="let user">
            @for (ur of user.roles; track ur.role.id) {
              <mat-chip>{{ ur.role.name }}</mat-chip>
            }
          </td>
        </ng-container>

        <!-- Status -->
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let user">
            <mat-icon [class.status-active]="user.isActive" [class.status-inactive]="!user.isActive">
              {{ user.isActive ? 'check_circle' : 'cancel' }}
            </mat-icon>
          </td>
        </ng-container>

        <!-- Created -->
        <ng-container matColumnDef="created">
          <th mat-header-cell *matHeaderCellDef>Created</th>
          <td mat-cell *matCellDef="let user">{{ user.createdAt | date:'short' }}</td>
        </ng-container>

        <!-- Actions -->
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef style="text-align:right">Actions</th>
          <td mat-cell *matCellDef="let user" style="text-align:right">
            <a mat-icon-button [routerLink]="['/users/edit', user.id]" matTooltip="Edit">
              <mat-icon>edit</mat-icon>
            </a>
            <button mat-icon-button color="warn" (click)="confirmDelete(user)" matTooltip="Delete">
              <mat-icon>delete</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
      </table>

      <mat-paginator [length]="total()" [pageSize]="limit" [pageIndex]="page - 1" [pageSizeOptions]="[10, 20, 50]" (page)="onPage($event)" showFirstLastButtons />
    </div>
  `,
})
export class UserListComponent implements OnInit {
  private userService = inject(UserService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  users = signal<User[]>([]);
  total = signal(0);
  loading = signal(false);
  page = 1;
  limit = 20;
  search = '';
  displayedColumns = ['avatar', 'name', 'username', 'roles', 'status', 'created', 'actions'];

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading.set(true);
    this.userService.getUsers(this.page, this.limit, this.search).subscribe({
      next: (res) => {
        this.users.set(res.data);
        this.total.set(res.pagination.total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onPage(e: PageEvent) {
    this.page = e.pageIndex + 1;
    this.limit = e.pageSize;
    this.loadUsers();
  }

  onSearch() {
    this.page = 1;
    this.loadUsers();
  }

  confirmDelete(user: User) {
    const confirmed = confirm(`Are you sure you want to delete ${user.username}?`);
    if (!confirmed) return;
    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        this.snack.open('User deleted', 'Close', { duration: 3000 });
        this.loadUsers();
      },
      error: (err) => this.snack.open(err.error?.message || 'Delete failed', 'Close', { duration: 4000 }),
    });
  }
}
