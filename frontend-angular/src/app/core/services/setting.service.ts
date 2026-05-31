import { Injectable, signal, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Setting, ApiResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class SettingService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/settings`;

  settings = signal<Setting[]>([]);
  groupedSettings = signal<Record<string, Setting[]>>({});
  loading = signal(false);

  getSettings(group?: string): Observable<ApiResponse<Setting[]>> {
    let params = new HttpParams();
    if (group) params = params.set('group', group);
    return this.http.get<ApiResponse<Setting[]>>(this.apiUrl, { params });
  }

  getGroupedSettings() {
    return this.http.get<ApiResponse<Record<string, Setting[]>>>(`${this.apiUrl}/grouped`);
  }

  updateSetting(key: string, value: string) {
    return this.http.put<ApiResponse<Setting>>(`${this.apiUrl}/${key}`, { value });
  }

  bulkUpdate(settings: { key: string; value?: string }[]) {
    return this.http.put<ApiResponse<Setting[]>>(this.apiUrl, { settings });
  }
}
