import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="verify-container">
      <div class="verify-card">
        <h2>Email Verification</h2>
        
        @if (isLoading) {
          <div class="loading">
            <p>Verifying your email...</p>
          </div>
        }

        @if (successMessage) {
          <div class="alert alert-success">
            <p>{{ successMessage }}</p>
            <a routerLink="/login" class="btn btn-primary">Go to Login</a>
          </div>
        }

        @if (errorMessage) {
          <div class="alert alert-danger">
            <p>{{ errorMessage }}</p>
            <a routerLink="/register" class="btn btn-secondary">Register Again</a>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .verify-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 80vh;
      padding: 20px;
    }

    .verify-card {
      background: white;
      padding: 40px;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      width: 100%;
      max-width: 500px;
      text-align: center;
    }

    h2 {
      margin-bottom: 30px;
      color: #333;
    }

    .loading {
      padding: 20px;
    }

    .alert {
      padding: 20px;
      border-radius: 4px;
      margin-bottom: 20px;
    }

    .alert-success {
      background-color: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }

    .alert-danger {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    .btn {
      display: inline-block;
      padding: 12px 24px;
      margin-top: 10px;
      text-decoration: none;
      border-radius: 4px;
      color: white;
    }

    .btn-primary {
      background-color: #007bff;
    }

    .btn-primary:hover {
      background-color: #0056b3;
    }

    .btn-secondary {
      background-color: #6c757d;
    }

    .btn-secondary:hover {
      background-color: #545b62;
    }
  `]
})
export class VerifyEmailComponent implements OnInit {
  isLoading = true;
  successMessage = '';
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('VerifyEmailComponent initialized');
    console.log('Full URL:', window.location.href);
    console.log('Query params:', this.route.snapshot.queryParams);

    const token = this.route.snapshot.queryParamMap.get('token');

    console.log('Token from URL:', token);
    console.log('Token is null?', token === null);
    console.log('Token is empty?', token === '');

    if (!token) {
      console.error('No token found in URL!');
      this.errorMessage = 'Invalid verification link.';
      this.isLoading = false;
      return;
    }

    console.log('Calling confirmEmail with token:', token);
    this.authService.confirmEmail(token).subscribe({
      next: (response) => {
        console.log('Email confirmed successfully:', response);
        this.successMessage = response.message;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Email confirmation error:', error);
        this.errorMessage = error.error?.message || 'Verification failed. The link may be expired.';
        this.isLoading = false;
      }
    });
  }
}
