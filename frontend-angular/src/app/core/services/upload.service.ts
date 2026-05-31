import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Setting, ApiResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class UploadService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/uploads`;

  uploadFile(file: File): Observable<ApiResponse<{ filename: string; original: string; path: string; size: number }>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(this.apiUrl, formData);
  }

  getUploads(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(this.apiUrl);
  }

  deleteUpload(filename: string) {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${filename}`);
  }

  getUrl(filename: string): string {
    return `${environment.apiUrl.replace('/api', '')}/uploads/${filename}`;
  }
}
