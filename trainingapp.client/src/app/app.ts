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
          <a routerLink="/home">💪 Training Tracker</a>
        </div>

        <div class="navbar-menu">
          @if (!(authService.isAuthenticated())) {
            <a routerLink="/login" class="nav-link">Login</a>
            <a routerLink="/register" class="nav-link">Register</a>
          } @else {
            <a routerLink="/trainings" class="nav-link">My Trainings</a>
            <a routerLink="/progress" class="nav-link">Progress</a>
            <button (click)="logout()" class="btn-logout">Logout</button>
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
  constructor(public authService: AuthService, private router: Router) { }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/home']);
  }
}
