import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { SettingService } from '../../../core/services/setting.service';
import { UploadService } from '../../../core/services/upload.service';
import { Setting } from '../../../core/models/api-response.model';

@Component({
  selector: 'app-seo-settings',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatCardModule, MatInputModule, MatFormFieldModule,
    MatButtonModule, MatIconModule, MatTabsModule,
    MatSnackBarModule, MatProgressBarModule, MatSelectModule,
  ],
  styles: [`
    h2 { color: #1a1a2e; margin: 0 0 20px; }
    .setting-row { display: flex; align-items: flex-start; gap: 16px; padding: 14px 0; border-bottom: 1px solid #eee; }
    .setting-row .label { flex: 1; min-width: 200px; }
    .setting-row .label strong { display: block; font-size: 14px; }
    .setting-row .label small { color: #888; font-size: 12px; }
    .setting-input { flex: 2; }
    .preview-card { background: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; margin-top: 12px; }
    .preview-card h4 { margin: 0 0 12px; color: #1a73e8; font-family: 'Roboto', sans-serif; font-size: 20px; }
    .preview-card p { color: #4d5156; font-size: 14px; margin: 0 0 8px; }
    .preview-card .url { color: #1a73e8; font-size: 12px; }
    .tab-content { padding: 16px 0; }
  `],
  template: `
    <h2>SEO Settings</h2>

    @if (loading()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    <mat-tab-group>
      <!-- Basic SEO -->
      <mat-tab label="Basic SEO">
        <div class="tab-content">
          <mat-card style="padding: 16px;">
            <div class="setting-row">
              <div class="label"><strong>Meta Title</strong><small>Page title shown in browser tab and search results</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.metaTitle')" (ngModelChange)="markDirty()" placeholder="My Website - Welcome" />
                <mat-hint align="end">{{ getValue('seo.metaTitle')?.length || 0 }}/60</mat-hint>
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>Meta Description</strong><small>Short description for search engine results</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <textarea matInput rows="3" [(ngModel)]="getValue('seo.metaDescription')" (ngModelChange)="markDirty()" placeholder="A brief description of your website"></textarea>
                <mat-hint align="end">{{ getValue('seo.metaDescription')?.length || 0 }}/160</mat-hint>
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>Meta Keywords</strong><small>Comma-separated keywords (legacy, some engines still use)</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.metaKeywords')" (ngModelChange)="markDirty()" placeholder="keyword1, keyword2, keyword3" />
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>Canonical URL</strong><small>Preferred URL for duplicate content</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.canonicalUrl')" (ngModelChange)="markDirty()" placeholder="https://www.example.com" />
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>Robots</strong><small>Search engine crawling instructions</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <mat-select [(ngModel)]="getValue('seo.robots')" (ngModelChange)="markDirty()">
                  <mat-option value="index, follow">Index, Follow (default)</mat-option>
                  <mat-option value="noindex, follow">No Index, Follow</mat-option>
                  <mat-option value="index, nofollow">Index, No Follow</mat-option>
                  <mat-option value="noindex, nofollow">No Index, No Follow</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
          </mat-card>

          <!-- Search Preview -->
          <div class="preview-card">
            <h4>{{ getValue('seo.metaTitle') || 'Page Title' }}</h4>
            <p class="url">{{ getValue('seo.canonicalUrl') || 'https://www.example.com' }}</p>
            <p>{{ getValue('seo.metaDescription') || 'Page description will appear here in search results.' }}</p>
          </div>
        </div>
      </mat-tab>

      <!-- Open Graph -->
      <mat-tab label="Open Graph">
        <div class="tab-content">
          <mat-card style="padding: 16px;">
            <div class="setting-row">
              <div class="label"><strong>OG Title</strong><small>Title when shared on social media</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.ogTitle')" (ngModelChange)="markDirty()" />
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>OG Description</strong><small>Description for social media previews</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <textarea matInput rows="3" [(ngModel)]="getValue('seo.ogDescription')" (ngModelChange)="markDirty()"></textarea>
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>OG Image</strong><small>Preview image URL (1200x630 recommended)</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.ogImage')" (ngModelChange)="markDirty()" placeholder="https://example.com/og-image.jpg" />
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>OG Type</strong><small>Type of content</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <mat-select [(ngModel)]="getValue('seo.ogType')" (ngModelChange)="markDirty()">
                  <mat-option value="website">Website</mat-option>
                  <mat-option value="article">Article</mat-option>
                  <mat-option value="product">Product</mat-option>
                  <mat-option value="profile">Profile</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>OG URL</strong><small>Canonical URL for the page</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.ogUrl')" (ngModelChange)="markDirty()" />
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>OG Site Name</strong><small>Your website name</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.ogSiteName')" (ngModelChange)="markDirty()" />
              </mat-form-field>
            </div>
          </mat-card>
        </div>
      </mat-tab>

      <!-- Twitter -->
      <mat-tab label="Twitter Cards">
        <div class="tab-content">
          <mat-card style="padding: 16px;">
            <div class="setting-row">
              <div class="label"><strong>Twitter Card Type</strong><small>Card format for Twitter</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <mat-select [(ngModel)]="getValue('seo.twitterCard')" (ngModelChange)="markDirty()">
                  <mat-option value="summary">Summary</mat-option>
                  <mat-option value="summary_large_image">Summary Large Image</mat-option>
                  <mat-option value="app">App</mat-option>
                  <mat-option value="player">Player</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>Twitter Site</strong><small>@username of website</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.twitterSite')" (ngModelChange)="markDirty()" placeholder="@yourwebsite" />
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>Twitter Creator</strong><small>@username of content creator</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.twitterCreator')" (ngModelChange)="markDirty()" placeholder="@creator" />
              </mat-form-field>
            </div>
          </mat-card>
        </div>
      </mat-tab>

      <!-- Analytics -->
      <mat-tab label="Analytics">
        <div class="tab-content">
          <mat-card style="padding: 16px;">
            <div class="setting-row">
              <div class="label"><strong>Google Analytics ID</strong><small>GA4 Measurement ID (G-XXXXXXXXXX)</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.googleAnalyticsId')" (ngModelChange)="markDirty()" placeholder="G-XXXXXXXXXX" />
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>Google Tag Manager ID</strong><small>GTM Container ID</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.googleTagManagerId')" (ngModelChange)="markDirty()" placeholder="GTM-XXXXXX" />
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>Google Verification</strong><small>Meta tag content for Google Search Console</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.googleVerification')" (ngModelChange)="markDirty()" placeholder="verification-code" />
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>Bing Verification</strong><small>Meta tag content for Bing Webmaster Tools</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.bingVerification')" (ngModelChange)="markDirty()" placeholder="verification-code" />
              </mat-form-field>
            </div>
          </mat-card>
        </div>
      </mat-tab>

      <!-- Appearance -->
      <mat-tab label="Appearance">
        <div class="tab-content">
          <mat-card style="padding: 16px;">
            <div class="setting-row">
              <div class="label"><strong>Favicon URL</strong><small>Browser tab icon (ICO, PNG, or SVG)</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.favicon')" (ngModelChange)="markDirty()" placeholder="/assets/favicon.ico" />
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>Theme Color</strong><small>Browser toolbar color (mobile)</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput type="color" [(ngModel)]="getValue('seo.themeColor')" (ngModelChange)="markDirty()" style="height:36px" />
              </mat-form-field>
            </div>
            <div class="setting-row">
              <div class="label"><strong>Apple Web App Title</strong><small>Title for iOS home screen</small></div>
              <mat-form-field appearance="outline" class="setting-input" subscriptSizing="dynamic">
                <input matInput [(ngModel)]="getValue('seo.appleMobileWebAppTitle')" (ngModelChange)="markDirty()" />
              </mat-form-field>
            </div>
          </mat-card>
        </div>
      </mat-tab>
    </mat-tab-group>

    <!-- Save Button -->
    <div style="display:flex;justify-content:flex-end;gap:12px;margin-top:24px">
      <button mat-button (click)="loadSettings()" [disabled]="saving()">Reset</button>
      <button mat-raised-button color="primary" (click)="saveAll()" [disabled]="!dirty() || saving()">
        @if (saving()) {
          <mat-icon>hourglass_empty</mat-icon>
        } @else {
          <mat-icon>save</mat-icon>
        }
        Save SEO Settings
      </button>
    </div>
  `,
})
export class SeoSettingsComponent implements OnInit {
  private settingService = inject(SettingService);
  private snack = inject(MatSnackBar);

  settings = signal<Setting[]>([]);
  loading = signal(false);
  saving = signal(false);
  dirty = signal(false);

  private settingMap = new Map<string, string>();

  ngOnInit() {
    this.loadSettings();
  }

  loadSettings() {
    this.loading.set(true);
    this.settingService.getSettings('seo').subscribe({
      next: (res) => {
        this.settings.set(res.data);
        this.settingMap.clear();
        res.data.forEach(s => this.settingMap.set(s.key, s.value || ''));
        this.loading.set(false);
        this.dirty.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  getValue(key: string): string {
    return this.settingMap.get(key) || '';
  }

  markDirty() {
    this.dirty.set(true);
  }

  saveAll() {
    this.saving.set(true);
    const updates = Array.from(this.settingMap.entries()).map(([key, value]) => ({ key, value }));
    this.settingService.bulkUpdate(updates).subscribe({
      next: () => {
        this.saving.set(false);
        this.dirty.set(false);
        this.snack.open('SEO settings saved', 'Close', { duration: 3000 });
      },
      error: (err) => {
        this.saving.set(false);
        this.snack.open(err.error?.message || 'Save failed', 'Close', { duration: 4000 });
      },
    });
  }
}
