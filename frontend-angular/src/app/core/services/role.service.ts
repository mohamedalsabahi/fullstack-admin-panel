import { Injectable, signal, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Role, Permission, PaginatedResponse, ApiResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class RoleService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/roles`;

  roles = signal<Role[]>([]);
  permissions = signal<Permission[]>([]);
  loading = signal(false);

  getRoles(page = 1, limit = 20): Observable<PaginatedResponse<Role>> {
    const params = new HttpParams().set('page', page).set('limit', limit);
    return this.http.get<PaginatedResponse<Role>>(this.apiUrl, { params });
  }

  getRole(id: string) {
    return this.http.get<ApiResponse<Role>>(`${this.apiUrl}/${id}`);
  }

  getAllPermissions() {
    return this.http.get<ApiResponse<Permission[]>>(`${this.apiUrl}/permissions/list`);
  }

  createRole(data: { name: string; description?: string; permissionIds?: string[] }) {
    return this.http.post<ApiResponse<Role>>(this.apiUrl, data);
  }

  updateRole(id: string, data: { name?: string; description?: string; permissionIds?: string[] }) {
    return this.http.put<ApiResponse<Role>>(`${this.apiUrl}/${id}`, data);
  }

  deleteRole(id: string) {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }
}
