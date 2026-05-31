import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-sidenav',
  standalone: true,
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive,
    MatToolbarModule, MatSidenavModule, MatListModule,
    MatIconModule, MatButtonModule, MatMenuModule, MatDividerModule,
  ],
  styles: [`
    .sidenav-container { height: 100vh; }
    .sidenav { width: 260px; background: #1a1a2e; color: #eee; }
    .sidenav .logo { padding: 20px; font-size: 20px; font-weight: 700; color: #fff; letter-spacing: 1px; }
    .sidenav .logo span { color: #6c63ff; }
    mat-nav-list a { color: #bbb !important; border-radius: 0 24px 24px 0; margin-right: 12px; }
    mat-nav-list a.active { color: #fff !important; background: rgba(108,99,255,0.15); }
    mat-nav-list a:hover { background: rgba(255,255,255,0.05); }
    mat-nav-list mat-icon { margin-right: 12px; }
    .content { padding: 24px; background: #f5f6fa; min-height: calc(100vh - 64px); }
    .toolbar { background: #fff !important; color: #333 !important; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
    .toolbar-spacer { flex: 1 1 auto; }
    .user-info { font-size: 14px; margin-right: 8px; }
  `],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav mode="side" opened class="sidenav">
        <div class="logo">Admin<span>Panel</span></div>
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active">
            <mat-icon>dashboard</mat-icon> Dashboard
          </a>
          <a mat-list-item routerLink="/users" routerLinkActive="active">
            <mat-icon>people</mat-icon> Users
          </a>
          <a mat-list-item routerLink="/roles" routerLinkActive="active">
            <mat-icon>admin_panel_settings</mat-icon> Roles
          </a>
          <a mat-list-item routerLink="/settings" routerLinkActive="active">
            <mat-icon>settings</mat-icon> Settings
          </a>
          <a mat-list-item routerLink="/seo" routerLinkActive="active">
            <mat-icon>tune</mat-icon> SEO Settings
          </a>
          <a mat-list-item routerLink="/logs" routerLinkActive="active">
            <mat-icon>history</mat-icon> Activity Logs
          </a>
        </mat-nav-list>
      </mat-sidenav>
      <mat-sidenav-content>
        <mat-toolbar class="toolbar">
          <span class="toolbar-spacer"></span>
          <span class="user-info">{{ auth.currentUser()?.username }}</span>
          <button mat-icon-button [matMenuTriggerFor]="menu">
            <mat-icon>account_circle</mat-icon>
          </button>
          <mat-menu #menu="matMenu">
            <button mat-menu-item (click)="auth.logout()">
              <mat-icon>logout</mat-icon> Logout
            </button>
          </mat-menu>
        </mat-toolbar>
        <div class="content">
          <router-outlet />
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
})
export class SidenavComponent {
  auth = inject(AuthService);
}
