import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateTrainingRequest, TrainingResponse, WeeklyProgress, AvailableDates } from '../models/training.model';

@Injectable({
  providedIn: 'root'
})
export class TrainingService {
  private apiUrl = 'https://localhost:7297/api/trainings';

  constructor(private http: HttpClient) {}

  createTraining(request: CreateTrainingRequest): Observable<TrainingResponse> {
    return this.http.post<TrainingResponse>(`${this.apiUrl}`, request);
  }

  getTraining(id: number): Observable<TrainingResponse> {
    return this.http.get<TrainingResponse>(`${this.apiUrl}/${id}`);
  }

  getUserTrainings(): Observable<TrainingResponse[]> {
    return this.http.get<TrainingResponse[]>(`${this.apiUrl}`);
  }

  updateTraining(id: number, request: CreateTrainingRequest): Observable<TrainingResponse> {
    return this.http.put<TrainingResponse>(`${this.apiUrl}/${id}`, request);
  }

  deleteTraining(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getMonthlyProgress(year: number, month: number): Observable<WeeklyProgress[]> {
    let params = new HttpParams();
    params = params.set('year', year.toString());
    params = params.set('month', month.toString());
    
    return this.http.get<WeeklyProgress[]>(`${this.apiUrl}/progress`, { params });
  }

  getAvailableDates(): Observable<AvailableDates> {
    return this.http.get<AvailableDates>(`${this.apiUrl}/available-dates`);
  }
}
