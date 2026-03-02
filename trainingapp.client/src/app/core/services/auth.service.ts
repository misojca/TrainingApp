import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5228/api/auth';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadUserFromToken();
  }

  register(request: RegisterRequest): Observable<{ result: AuthResponse; message: string }> {
    return this.http.post<{ result: AuthResponse; message: string }>(`${this.apiUrl}/register`, request)
      .pipe(
        tap(response => this.setSession(response.result))
      );
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request)
      .pipe(
        tap(response => this.setSession(response))
      );
  }

  confirmEmail(token: string): Observable<{ message: string }> {
    return this.http.get<{ message: string }>(`${this.apiUrl}/confirm-email`, {
      params: { token }
    });
  }

  resendConfirmation(email: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/resend-confirmation`, { email });
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    this.currentUserSubject.next(null);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  private setSession(authResult: AuthResponse): void {
    localStorage.setItem('token', authResult.token);
    localStorage.setItem('username', authResult.username || '');
    localStorage.setItem('email', authResult.email || '');
    this.currentUserSubject.next({
      userId: authResult.userId,
      email: authResult.email,
      username: authResult.username || ''
    });
  }

  private loadUserFromToken(): void {
    const token = this.getToken();
    const username = localStorage.getItem('username');
    const email = localStorage.getItem('email');

    if (token && username) {
      const payload = this.parseJwt(token);
      this.currentUserSubject.next({
        userId: payload.sub,
        email: email || payload.email || '',
        username: username
      });
    }
  }

  private parseJwt(token: string): any {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(window.atob(base64));
  }
}
