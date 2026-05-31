import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ActivityLog, PaginatedResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class LogService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/logs`;

  getLogs(page = 1, limit = 50): Observable<PaginatedResponse<ActivityLog>> {
    const params = new HttpParams().set('page', page).set('limit', limit);
    return this.http.get<PaginatedResponse<ActivityLog>>(this.apiUrl, { params });
  }
}
