import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="home-container">
      @if (authService.currentUser$ | async; as user) {
        <div class="welcome-section">
          <h1>Welcome back, {{ user.email }}!</h1>
          <p>Continue tracking your training progress</p>
          <div class="action-buttons">
            <a routerLink="/trainings" class="btn btn-primary">
              <i class="fas fa-dumbbell"></i> View My Trainings
            </a>
            <a routerLink="/progress" class="btn btn-secondary">
              <i class="fas fa-chart-line"></i> View Progress
            </a>
          </div>
        </div>
      } @else {
        <div class="hero-section">
          <div class="hero-content">
            <h1 class="hero-title">Training Tracker</h1>
            <p class="hero-subtitle">Track your fitness journey, achieve your goals</p>

            <div class="features-grid">
              <div class="feature-card">
                <div class="feature-icon cardio">
                  <i class="fas fa-person-running"></i>
                </div>
                <h3>Track Workouts</h3>
                <p>Log your training sessions with detailed information about duration, intensity, and calories burned</p>
              </div>

              <div class="feature-card">
                <div class="feature-icon progress">
                  <i class="fas fa-chart-line"></i>
                </div>
                <h3>Monitor Progress</h3>
                <p>Visualize your fitness progress with weekly statistics and performance insights</p>
              </div>

              <div class="feature-card">
                <div class="feature-icon customize">
                  <i class="fas fa-sliders"></i>
                </div>
                <h3>Customizable</h3>
                <p>Set your own difficulty levels, track fatigue, and add personal notes to every workout</p>
              </div>
            </div>

            <div class="cta-section">
              <h2>Ready to start training?</h2>
              <div class="cta-buttons">
                <a routerLink="/login" class="btn btn-primary btn-large">
                  <i class="fas fa-sign-in-alt"></i> Login
                </a>
                <a routerLink="/register" class="btn btn-secondary btn-large">
                  <i class="fas fa-user-plus"></i> Create Account
                </a>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    * {
      box-sizing: border-box;
    }

    .home-container {
      min-height: 100vh;
      margin: 0;
      padding: 0;
    }

    /* Welcome Section for Logged in Users */
    .welcome-section {
      max-width: 800px;
      margin: 60px auto;
      text-align: center;
      padding: 40px;
      background: linear-gradient(135deg, #5DADE2 0%, #2E86C1 100%);
      border-radius: 12px;
      color: white;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    }

    .welcome-section h1 {
      font-size: 2.5rem;
      margin-bottom: 10px;
      font-weight: 700;
    }

    .welcome-section p {
      font-size: 1.1rem;
      margin-bottom: 30px;
      opacity: 0.95;
    }

    /* Hero Section for Non-logged in Users */
    .hero-section {
      background: linear-gradient(135deg, #5DADE2 0%, #2E86C1 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      margin: 0;
      width: 100%;
      min-height: auto;
      padding-top: 40px;
      padding-bottom: 40px;
    }

    .hero-content {
      max-width: 1200px;
      width: 100%;
      padding: 0 20px;
    }

    .hero-title {
      font-size: 3.5rem;
      color: white;
      text-align: center;
      margin-bottom: 10px;
      font-weight: 800;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
    }

    .hero-subtitle {
      font-size: 1.3rem;
      color: rgba(255, 255, 255, 0.9);
      text-align: center;
      margin-bottom: 40px;
    }

    /* Features Grid */
    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 25px;
      margin-bottom: 40px;
    }

    .feature-card {
      background: white;
      padding: 30px;
      border-radius: 12px;
      text-align: center;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .feature-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
    }

    .feature-icon {
      width: 80px;
      height: 80px;
      margin: 0 auto 20px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2.5rem;
      color: white;
    }

    .feature-icon.cardio {
      background: linear-gradient(135deg, #FF6B6B, #FF8E72);
    }

    .feature-icon.progress {
      background: linear-gradient(135deg, #4ECDC4, #44A08D);
    }

    .feature-icon.flexibility {
      background: linear-gradient(135deg, #FFB347, #FFA07A);
    }

    .feature-icon.customize {
      background: linear-gradient(135deg, #9B59B6, #8E44AD);
    }

    .feature-card h3 {
      color: #333;
      margin-bottom: 12px;
      font-size: 1.3rem;
    }

    .feature-card p {
      color: #666;
      line-height: 1.6;
      font-size: 0.95rem;
    }

    /* CTA Section */
    .cta-section {
      text-align: center;
      padding: 30px;
      background: rgba(255, 255, 255, 0.95);
      border-radius: 12px;
      margin: 0 auto;
      max-width: 800px;
    }

    .cta-section h2 {
      color: #333;
      font-size: 1.8rem;
      margin-bottom: 25px;
      font-weight: 700;
    }

    /* Action Buttons */
    .action-buttons,
    .cta-buttons {
      display: flex;
      gap: 15px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 14px 28px;
      text-decoration: none;
      border-radius: 8px;
      border: none;
      cursor: pointer;
      font-size: 1rem;
      font-weight: 600;
      transition: all 0.3s ease;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .btn-primary {
      background: linear-gradient(135deg, #5DADE2 0%, #2E86C1 100%);
      color: white;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
    }

    .btn-secondary {
      background-color: #f0f0f0;
      color: #333;
    }

    .btn-secondary:hover {
      background-color: #e0e0e0;
      transform: translateY(-2px);
    }

    .welcome-section .btn-secondary {
      background-color: rgba(255, 255, 255, 0.2);
      color: white;
      border: 2px solid white;
    }

    .welcome-section .btn-secondary:hover {
      background-color: rgba(255, 255, 255, 0.3);
    }

    .btn-large {
      padding: 16px 32px;
      font-size: 1.1rem;
    }

    .btn i {
      font-size: 1.2em;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .hero-title {
        font-size: 2.5rem;
      }

      .hero-subtitle {
        font-size: 1rem;
      }

      .features-grid {
        grid-template-columns: 1fr;
      }

      .action-buttons,
      .cta-buttons {
        flex-direction: column;
      }

      .btn {
        width: 100%;
        justify-content: center;
      }

      .welcome-section {
        margin: 30px auto;
        padding: 25px;
      }

      .welcome-section h1 {
        font-size: 1.8rem;
      }
    }
  `]
})
export class HomeComponent {
  constructor(public authService: AuthService) {}
}
