import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, RouterLink],
  template: `
    <div class="app-container">
      <nav class="navbar">
        <div class="navbar-brand">
          <a routerLink="/home">
            <i class="fas fa-dumbbell"></i>
            <span>Training Tracker</span>
          </a>
        </div>

        <div class="navbar-menu">
          @if (!(authService.isAuthenticated())) {
            <a routerLink="/login" class="nav-link">
              <i class="fas fa-sign-in-alt"></i> Login
            </a>
            <a routerLink="/register" class="nav-link">
              <i class="fas fa-user-plus"></i> Register
            </a>
          } @else {
            <a routerLink="/trainings" class="nav-link">
              <i class="fas fa-list"></i> My Trainings
            </a>
            <a routerLink="/progress" class="nav-link">
              <i class="fas fa-chart-line"></i> Progress
            </a>

            <div class="profile-menu">
              <button class="profile-btn" (click)="toggleProfileMenu()" title="Profile">
                <i class="fas fa-user-circle"></i>
              </button>

              @if (showProfileMenu) {
                <div class="dropdown-menu">
                  <div class="dropdown-header">
                    <span class="username">{{ (authService.currentUser$ | async)?.email }}</span>
                  </div>
                  <button (click)="logout()" class="dropdown-item logout-item">
                    <i class="fas fa-sign-out-alt"></i> Logout
                  </button>
                </div>
              }
            </div>
          }
        </div>
      </nav>

      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styleUrls: ['./app.css']
})
export class App {
  showProfileMenu = false;

  constructor(public authService: AuthService, private router: Router) { }

  toggleProfileMenu(): void {
    this.showProfileMenu = !this.showProfileMenu;
  }

  logout(): void {
    this.authService.logout();
    this.showProfileMenu = false;
    this.router.navigate(['/home']);
  }
}
