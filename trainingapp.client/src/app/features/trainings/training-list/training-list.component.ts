import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-training-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="training-container">
      <div class="header">
        <h1>My Trainings</h1>
        <button (click)="logout()" class="btn btn-secondary">Logout</button>
      </div>
      
      <div class="content">
        <p>Your training list will appear here.</p>
        <a routerLink="/home" class="btn btn-primary">Back to Home</a>
      </div>
    </div>
  `,
  styles: [`
    .training-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }

    h1 {
      color: #333;
    }

    .content {
      background: white;
      padding: 40px;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      text-align: center;
    }

    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      text-decoration: none;
      display: inline-block;
      margin: 10px;
    }

    .btn-primary {
      background-color: #007bff;
      color: white;
    }

    .btn-secondary {
      background-color: #6c757d;
      color: white;
    }
  `]
})
export class TrainingListComponent {
  constructor(private authService: AuthService) {}

  logout(): void {
    this.authService.logout();
  }
}
