import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="register-container">
      <div class="register-card">
        <div class="register-header">
          <i class="fas fa-user-plus"></i>
          <h2>Create Account</h2>
          <p>Join us and start tracking your fitness</p>
        </div>

        @if (errorMessage) {
          <div class="alert alert-danger">
            <i class="fas fa-exclamation-circle"></i> {{ errorMessage }}
          </div>
        }

        @if (successMessage) {
          <div class="alert alert-success">
            <i class="fas fa-check-circle"></i> {{ successMessage }}
          </div>
        }

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="username">
              <i class="fas fa-user"></i> Username
            </label>
            <input 
              type="text" 
              id="username" 
              formControlName="username" 
              class="form-control"
              placeholder="Choose a username"
              [class.is-invalid]="registerForm.get('username')?.invalid && registerForm.get('username')?.touched">
            @if (registerForm.get('username')?.invalid && registerForm.get('username')?.touched) {
              <div class="invalid-feedback">
                <i class="fas fa-times-circle"></i> Username is required (3+ characters)
              </div>
            }
          </div>

          <div class="form-group">
            <label for="email">
              <i class="fas fa-envelope"></i> Email Address
            </label>
            <input 
              type="email" 
              id="email" 
              formControlName="email" 
              class="form-control"
              placeholder="your.email@example.com"
              [class.is-invalid]="registerForm.get('email')?.invalid && registerForm.get('email')?.touched">
            @if (registerForm.get('email')?.invalid && registerForm.get('email')?.touched) {
              <div class="invalid-feedback">
                <i class="fas fa-times-circle"></i> Valid email is required
              </div>
            }
          </div>

          <div class="form-group">
            <label for="password">
              <i class="fas fa-lock"></i> Password
            </label>
            <input 
              type="password" 
              id="password" 
              formControlName="password" 
              class="form-control"
              placeholder="At least 8 characters"
              [class.is-invalid]="registerForm.get('password')?.invalid && registerForm.get('password')?.touched">
            @if (registerForm.get('password')?.invalid && registerForm.get('password')?.touched) {
              <div class="invalid-feedback">
                <i class="fas fa-times-circle"></i> Password must be at least 8 characters
              </div>
            }
          </div>

          <div class="form-group">
            <label for="confirmPassword">
              <i class="fas fa-lock"></i> Confirm Password
            </label>
            <input 
              type="password" 
              id="confirmPassword" 
              formControlName="confirmPassword" 
              class="form-control"
              placeholder="Repeat your password"
              [class.is-invalid]="registerForm.hasError('passwordMismatch') && registerForm.get('confirmPassword')?.touched">
            @if (registerForm.hasError('passwordMismatch') && registerForm.get('confirmPassword')?.touched) {
              <div class="invalid-feedback">
                <i class="fas fa-times-circle"></i> Passwords do not match
              </div>
            }
          </div>

          <button type="submit" [disabled]="registerForm.invalid || isLoading" class="btn btn-primary">
            <i class="fas fa-user-plus"></i>
            {{ isLoading ? 'Creating Account...' : 'Create Account' }}
          </button>
        </form>

        <div class="auth-footer">
          <p>Already have an account? <a routerLink="/login">Sign in</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    * {
      box-sizing: border-box;
    }

    .register-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 80vh;
      padding: 20px;
      background: linear-gradient(135deg, #5DADE2 0%, #2E86C1 100%);
    }

    .register-card {
      background: white;
      padding: 40px;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
      width: 100%;
      max-width: 420px;
    }

    .register-header {
      text-align: center;
      margin-bottom: 30px;
    }

    .register-header i {
      font-size: 3rem;
      color: #5DADE2;
      margin-bottom: 10px;
    }

    h2 {
      text-align: center;
      margin: 10px 0;
      color: #333;
      font-size: 1.8rem;
      font-weight: 700;
    }

    .register-header p {
      color: #666;
      font-size: 0.95rem;
      margin: 0;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      color: #333;
      font-weight: 600;
      font-size: 0.95rem;
    }

    label i {
      margin-right: 6px;
      color: #5DADE2;
    }

    .form-control {
      width: 100%;
      padding: 12px 14px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 0.95rem;
      transition: all 0.3s ease;
      font-family: inherit;
    }

    .form-control:focus {
      outline: none;
      border-color: #5DADE2;
      box-shadow: 0 0 0 3px rgba(93, 173, 226, 0.1);
    }

    .form-control.is-invalid {
      border-color: #FF6B6B;
      background-color: rgba(255, 107, 107, 0.05);
    }

    .form-control.is-invalid:focus {
      box-shadow: 0 0 0 3px rgba(255, 107, 107, 0.1);
    }

    .invalid-feedback {
      color: #FF6B6B;
      font-size: 0.85rem;
      margin-top: 6px;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .invalid-feedback i {
      font-size: 0.8rem;
    }

    .btn {
      width: 100%;
      padding: 12px 16px;
      background: linear-gradient(135deg, #5DADE2 0%, #2E86C1 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      margin-top: 20px;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: 0 4px 12px rgba(93, 173, 226, 0.3);
    }

    .btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(93, 173, 226, 0.4);
    }

    .btn:active:not(:disabled) {
      transform: translateY(0);
    }

    .btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .btn i {
      font-size: 1.1rem;
    }

    .alert {
      padding: 14px 16px;
      margin-bottom: 20px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .alert-danger {
      background-color: #FFE5E5;
      color: #C92A2A;
      border: 1px solid #FF6B6B;
    }

    .alert-success {
      background-color: #E7F5E7;
      color: #2B8A2B;
      border: 1px solid #4ECDC4;
    }

    .alert i {
      font-size: 1.1rem;
      flex-shrink: 0;
    }

    .auth-footer {
      text-align: center;
      margin-top: 25px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
    }

    .auth-footer p {
      color: #666;
      font-size: 0.95rem;
      margin: 0;
    }

    .auth-footer a {
      color: #5DADE2;
      text-decoration: none;
      font-weight: 600;
      transition: all 0.3s ease;
    }

    .auth-footer a:hover {
      color: #2E86C1;
      text-decoration: underline;
    }

    @media (max-width: 480px) {
      .register-card {
        padding: 30px 20px;
      }

      h2 {
        font-size: 1.5rem;
      }

      .register-header i {
        font-size: 2.5rem;
      }

      .btn {
        padding: 11px 14px;
        font-size: 0.95rem;
      }
    }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.registerForm.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const { username, email, password } = this.registerForm.value;

    this.authService.register({ username, email, password }).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.successMessage = 'Registration successful! Please check your email and click the verification link to activate your account.';
        this.registerForm.reset();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Registration failed. Please try again.';
        console.error('Registration error:', error);
      }
    });
  }
}
