import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { UserService } from '../../core/services/user.service';
import { RoleService } from '../../core/services/role.service';
import { LogService } from '../../core/services/log.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  styles: [`
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-bottom: 24px; }
    .stat-card { display: flex; align-items: center; padding: 20px; }
    .stat-icon { font-size: 40px; width: 40px; height: 40px; margin-right: 16px; color: #6c63ff; }
    .stat-info h3 { margin: 0; font-size: 28px; font-weight: 700; }
    .stat-info p { margin: 4px 0 0; color: #888; font-size: 14px; }
    .welcome { margin-bottom: 24px; }
    .welcome h1 { margin: 0; font-size: 24px; color: #1a1a2e; }
    .welcome p { margin: 4px 0 0; color: #888; }
    .recent-activity { margin-top: 8px; }
    .activity-item { display: flex; align-items: center; padding: 12px 0; border-bottom: 1px solid #eee; }
    .activity-icon { margin-right: 12px; color: #6c63ff; }
  `],
  template: `
    <div class="welcome">
      <h1>Welcome, {{ auth.currentUser()?.firstName || auth.currentUser()?.username }}!</h1>
      <p>Here's an overview of your application</p>
    </div>

    <div class="stats-grid">
      <mat-card class="stat-card">
        <mat-icon class="stat-icon">people</mat-icon>
        <div class="stat-info">
          <h3>{{ totalUsers() }}</h3>
          <p>Total Users</p>
        </div>
      </mat-card>
      <mat-card class="stat-card">
        <mat-icon class="stat-icon">admin_panel_settings</mat-icon>
        <div class="stat-info">
          <h3>{{ totalRoles() }}</h3>
          <p>Roles</p>
        </div>
      </mat-card>
      <mat-card class="stat-card">
        <mat-icon class="stat-icon">security</mat-icon>
        <div class="stat-info">
          <h3>{{ totalPermissions() }}</h3>
          <p>Permissions</p>
        </div>
      </mat-card>
    </div>

    <mat-card class="recent-activity">
      <h3 style="margin: 0 0 12px; padding: 16px 16px 0;">Recent Activity</h3>
      @if (loading()) {
        <p style="padding: 16px; color: #888;">Loading...</p>
      } @else {
        @for (log of recentLogs(); track log.id) {
          <div class="activity-item" style="padding: 12px 16px;">
            <mat-icon class="activity-icon">{{ getActionIcon(log.action) }}</mat-icon>
            <div>
              <strong>{{ log.action }}</strong>
              @if (log.user) {
                <span style="color: #888; margin-left: 8px;">by {{ log.user.username }}</span>
              }
              <p style="margin: 2px 0 0; color: #888; font-size: 12px;">{{ log.createdAt | date:'medium' }}</p>
            </div>
          </div>
        } @empty {
          <p style="padding: 16px; color: #888;">No recent activity</p>
        }
      }
    </mat-card>
  `,
})
export class DashboardComponent implements OnInit {
  private userService = inject(UserService);
  private roleService = inject(RoleService);
  private logService = inject(LogService);
  auth = inject(AuthService);

  totalUsers = signal(0);
  totalRoles = signal(0);
  totalPermissions = signal(0);
  recentLogs = signal<any[]>([]);
  loading = signal(false);

  ngOnInit() {
    this.loading.set(true);

    this.userService.getUsers(1, 1).subscribe({
      next: (res) => this.totalUsers.set(res.pagination.total),
    });

    this.roleService.getRoles(1, 1).subscribe({
      next: (res) => this.totalRoles.set(res.pagination.total),
    });

    this.roleService.getAllPermissions().subscribe({
      next: (res) => this.totalPermissions.set(res.data.length),
    });

    this.logService.getLogs(1, 10).subscribe({
      next: (res) => {
        this.recentLogs.set(res.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  getActionIcon(action: string): string {
    if (action.includes('login')) return 'login';
    if (action.includes('create')) return 'add_circle';
    if (action.includes('delete')) return 'delete';
    if (action.includes('update')) return 'edit';
    return 'info';
  }
}
