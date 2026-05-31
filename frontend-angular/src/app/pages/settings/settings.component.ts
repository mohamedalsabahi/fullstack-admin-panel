import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { SettingService } from '../../../core/services/setting.service';
import { Setting } from '../../../core/models/api-response.model';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatCardModule, MatInputModule, MatFormFieldModule,
    MatButtonModule, MatIconModule, MatSlideToggleModule,
    MatTabsModule, MatSnackBarModule, MatProgressBarModule,
  ],
  styles: [`
    h2 { color: #1a1a2e; margin: 0 0 20px; }
    .setting-row { display: flex; align-items: center; gap: 16px; padding: 12px 0; border-bottom: 1px solid #eee; }
    .setting-row .label { flex: 1; }
    .setting-row .label strong { display: block; }
    .setting-row .label small { color: #888; font-size: 12px; }
    .setting-input { width: 300px; }
    .group-header { padding: 16px 0 8px; font-size: 14px; font-weight: 600; color: #6c63ff; text-transform: uppercase; letter-spacing: 1px; }
  `],
  template: `
    <h2>Settings</h2>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    @for (groupName of groupNames(); track groupName) {
      <mat-card style="margin-bottom: 16px; padding: 16px;">
        <div class="group-header">{{ groupName }}</div>
        @for (setting of getGroupSettings(groupName); track setting.id) {
          <div class="setting-row">
            <div class="label">
              <strong>{{ setting.key }}</strong>
              <small>{{ setting.description }}</small>
            </div>
            @if (setting.type === 'boolean') {
              <mat-slide-toggle
                [checked]="setting.value === 'true'"
                (change)="updateSetting(setting, $event.checked ? 'true' : 'false')">
              </mat-slide-toggle>
            } @else if (setting.type === 'number') {
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput type="number" [ngModel]="setting.value" (ngModelChange)="updateSetting(setting, $event)" />
              </mat-form-field>
            } @else {
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [ngModel]="setting.value" (ngModelChange)="updateSetting(setting, $event)" />
              </mat-form-field>
            }
          </div>
        }
      </mat-card>
    }

    @if (saving()) {
      <div style="position:fixed;bottom:24px;right:24px;background:#6c63ff;color:#fff;padding:12px 24px;border-radius:8px;display:flex;align-items:center;gap:8px;">
        <mat-icon>save</mat-icon> Saving...
      </div>
    }
  `,
})
export class SettingsComponent implements OnInit {
  private settingService = inject(SettingService);
  private snack = inject(MatSnackBar);

  settings = signal<Setting[]>([]);
  groupNames = signal<string[]>([]);
  loading = signal(false);
  saving = signal(false);

  ngOnInit() {
    this.loadSettings();
  }

  loadSettings() {
    this.loading.set(true);
    this.settingService.getGroupedSettings().subscribe({
      next: (res) => {
        this.groupNames.set(Object.keys(res.data));
        const all = Object.values(res.data).flat() as Setting[];
        this.settings.set(all);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  getGroupSettings(group: string) {
    return this.settings().filter((s) => s.group === group);
  }

  updateSetting(setting: Setting, value: string) {
    setting.value = value;
    this.saving.set(true);
    this.settingService.updateSetting(setting.key, value).subscribe({
      next: () => {
        this.saving.set(false);
        this.snack.open(`${setting.key} updated`, 'Close', { duration: 2000 });
      },
      error: () => this.saving.set(false),
    });
  }
}
