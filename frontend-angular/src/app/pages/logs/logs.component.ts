import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatCardModule } from '@angular/material/card';
import { LogService } from '../../../core/services/log.service';
import { ActivityLog } from '../../../core/models/api-response.model';

@Component({
  selector: 'app-logs',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule, MatPaginatorModule, MatChipsModule,
    MatProgressBarModule, MatCardModule,
  ],
  styles: [`
    h2 { color: #1a1a2e; margin: 0 0 20px; }
    table { width: 100%; }
    .action-chip { font-size: 12px; }
  `],
  template: `
    <h2>Activity Logs</h2>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    <div style="background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,0.08)">
      <table mat-table [dataSource]="logs()">
        <ng-container matColumnDef="action">
          <th mat-header-cell *matHeaderCellDef>Action</th>
          <td mat-cell *matCellDef="let log">
            <mat-chip class="action-chip">{{ log.action }}</mat-chip>
          </td>
        </ng-container>

        <ng-container matColumnDef="entity">
          <th mat-header-cell *matHeaderCellDef>Entity</th>
          <td mat-cell *matCellDef="let log">{{ log.entity || '-' }}</td>
        </ng-container>

        <ng-container matColumnDef="user">
          <th mat-header-cell *matHeaderCellDef>User</th>
          <td mat-cell *matCellDef="let log">
            {{ log.user?.username || 'System' }}
          </td>
        </ng-container>

        <ng-container matColumnDef="ip">
          <th mat-header-cell *matHeaderCellDef>IP</th>
          <td mat-cell *matCellDef="let log">{{ log.ipAddress || '-' }}</td>
        </ng-container>

        <ng-container matColumnDef="timestamp">
          <th mat-header-cell *matHeaderCellDef>Timestamp</th>
          <td mat-cell *matCellDef="let log">{{ log.createdAt | date:'medium' }}</td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
      </table>
      <mat-paginator [length]="total()" [pageSize]="50" [pageIndex]="0" (page)="onPage($event)" showFirstLastButtons />
    </div>
  `,
})
export class LogsComponent implements OnInit {
  private logService = inject(LogService);

  logs = signal<ActivityLog[]>([]);
  total = signal(0);
  loading = signal(false);
  displayedColumns = ['action', 'entity', 'user', 'ip', 'timestamp'];

  ngOnInit() {
    this.loadLogs();
  }

  loadLogs() {
    this.loading.set(true);
    this.logService.getLogs(1, 50).subscribe({
      next: (res) => {
        this.logs.set(res.data);
        this.total.set(res.pagination.total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onPage(e: PageEvent) {
    this.loading.set(true);
    this.logService.getLogs(e.pageIndex + 1, e.pageSize).subscribe({
      next: (res) => {
        this.logs.set(res.data);
        this.total.set(res.pagination.total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
