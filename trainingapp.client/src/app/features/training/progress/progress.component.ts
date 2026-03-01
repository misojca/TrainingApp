import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { TrainingService } from '../../../core/services/training.service';
import { WeeklyProgress, AvailableDates, MonthOption } from '../../../core/models/training.model';

@Component({
  selector: 'app-progress',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="progress-container">
      <div class="progress-header">
        <h1 class="progress-title">
          <div class="feature-icon progress">
            <i class="fas fa-chart-line"></i>
          </div>
          Monthly Progress
        </h1>
        <p class="subtitle">Track your training journey</p>
      </div>

      @if (isLoadingDates) {
        <div class="loading-state">
          <div class="spinner"></div>
          <p>Loading available dates...</p>
        </div>
      } @else {
        <div class="date-selector-card">
          <div class="form-group">
            <label for="month"><i class="fas fa-calendar"></i> Month</label>
            <select id="month" [(ngModel)]="selectedMonth" (change)="loadProgress()" [disabled]="isLoading" class="modern-select">
              @for (month of months; track month.value) {
                <option [value]="month.value">{{ month.label }}</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label for="year"><i class="fas fa-calendar-alt"></i> Year</label>
            <select id="year" [(ngModel)]="selectedYear" (change)="loadProgress()" [disabled]="isLoading" class="modern-select">
              @for (year of years; track year) {
                <option [value]="year">{{ year }}</option>
              }
            </select>
          </div>

          @if (isLoading) {
            <div class="loading-indicator">
              <div class="mini-spinner"></div>
              <span>Loading progress...</span>
            </div>
          }
        </div>

        <!-- Empty State -->
        @if (!isLoading && weeklyProgress.length === 0) {
          <div class="empty-state">
            <div class="empty-icon">🏋️</div>
            <h3>No trainings yet</h3>
            <p>No trainings found for {{ getSelectedMonthName() }} {{ selectedYear }}.</p>
            <p class="secondary-text">Start logging your workouts to see your progress!</p>
          </div>
        }

        <!-- Progress Grid -->
        @if (!isLoading && weeklyProgress.length > 0) {
          <div class="progress-stats-header">
            <div class="stat-card total-duration">
              <div class="stat-icon">⏱️</div>
              <div class="stat-content">
                <span class="stat-label">Total Duration</span>
                <span class="stat-value">{{ getTotalDuration() }} min</span>
              </div>
            </div>
            <div class="stat-card total-workouts">
              <div class="stat-icon"><i class="fas fa-dumbbell"></i></div>
              <div class="stat-content">
                <span class="stat-label">Total Workouts</span>
                <span class="stat-value">{{ getTotalWorkouts() }}</span>
              </div>
            </div>
            <div class="stat-card avg-difficulty">
              <div class="stat-icon">📈</div>
              <div class="stat-content">
                <span class="stat-label">Avg Difficulty</span>
                <span class="stat-value">{{ getAverageDifficulty() }}/10</span>
              </div>
            </div>
          </div>

          <div class="progress-grid">
            @for (week of weeklyProgress; track week.weekNumber) {
              <div class="week-card">
                <div class="week-header">
                  <h3>Week {{ week.weekNumber }}</h3>
                  <span class="week-dates">{{ formatDateRange(week.startDate, week.endDate) }}</span>
                </div>

                <div class="stats-container">
                  <div class="stat-row">
                    <div class="stat-item">
                      <span class="icon">⏱️</span>
                      <div class="stat-text">
                        <span class="label">Duration</span>
                        <span class="value">{{ week.totalDuration }} min</span>
                      </div>
                    </div>
                    <div class="stat-item">
                      <span class="icon">💪</span>
                      <div class="stat-text">
                        <span class="label">Workouts</span>
                        <span class="value">{{ week.trainingCount }}</span>
                      </div>
                    </div>
                  </div>

                  <!-- Difficulty -->
                  <div class="metric-block">
                    <div class="metric-header">
                      <span class="metric-label">Avg Difficulty</span>
                      <span class="metric-value difficulty-{{ getDifficultyLevel(week.averageDifficulty) }}">
                        {{ week.averageDifficulty | number:'1.1-1' }}/10
                      </span>
                    </div>
                    <div class="progress-bar">
                      <div class="progress-fill difficulty-fill" [style.width.%]="(week.averageDifficulty / 10) * 100"></div>
                    </div>
                  </div>

                  <!-- Fatigue -->
                  <div class="metric-block">
                    <div class="metric-header">
                      <span class="metric-label">Avg Fatigue</span>
                      @if (week.averageFatigue !== null && week.averageFatigue !== undefined) {
                        <span class="metric-value fatigue-{{ getFatigueLevel(week.averageFatigue) }}">
                          {{ week.averageFatigue | number:'1.1-1' }}/10
                        </span>
                      } @else {
                        <span class="metric-value-na">N/A</span>
                      }
                    </div>
                    <div class="progress-bar">
                      <div class="progress-fill fatigue-fill" [style.width.%]="(week.averageFatigue !== null && week.averageFatigue !== undefined) ? (week.averageFatigue / 10) * 100 : 0"></div>
                    </div>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      }

      @if (errorMessage) {
        <div class="alert alert-danger">
          <span class="alert-icon"><i class="fas fa-exclamation-triangle"></i></span>
          {{ errorMessage }}
        </div>
      }
    </div>
  `,
  styles: [`
    .progress-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #5DADE2 0%, #2E86C1 100%);
      padding: 40px 20px;
    }

    .progress-header {
      text-align: center;
      color: white;
      margin-bottom: 40px;
    }

    .progress-header h1 {
      font-size: 2.5rem;
      margin: 0 0 10px 0;
    }

    .subtitle {
      font-size: 1.1rem;
      opacity: 0.9;
    }

    .date-selector-card {
      background: white;
      border-radius: 12px;
      padding: 25px;
      margin-bottom: 30px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
      display: flex;
      gap: 20px;
      align-items: flex-end;
      flex-wrap: wrap;
    }

    .form-group {
      flex: 1;
      min-width: 150px;
    }

    .form-group label {
      display: block;
      font-weight: 600;
      color: #333;
      margin-bottom: 8px;
      font-size: 0.95rem;
    }

    .modern-select {
      width: 100%;
      padding: 12px 16px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 1rem;
      background: white;
      cursor: pointer;
      transition: all 0.3s ease;
      font-weight: 500;
    }

    .modern-select:hover {
      border-color: #5DADE2;
    }

    .modern-select:focus {
      outline: none;
      border-color: #5DADE2;
      box-shadow: 0 0 0 3px rgba(93, 173, 226, 0.1);
    }

    .modern-select:disabled {
      background-color: #f5f5f5;
      cursor: not-allowed;
      opacity: 0.6;
    }

    .loading-state {
      text-align: center;
      padding: 60px 20px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    }

    .spinner {
      width: 50px;
      height: 50px;
      margin: 0 auto 20px;
      border: 4px solid #f0f0f0;
      border-top: 4px solid #5DADE2;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    .loading-indicator {
      display: flex;
      align-items: center;
      gap: 10px;
      color: #5DADE2;
      font-weight: 500;
    }

    .mini-spinner {
      width: 20px;
      height: 20px;
      border: 2px solid #f0f0f0;
      border-top: 2px solid #5DADE2;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .empty-state {
      background: white;
      border-radius: 12px;
      padding: 60px 20px;
      text-align: center;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 20px;
    }

    .empty-state h3 {
      color: #333;
      font-size: 1.5rem;
      margin: 0 0 10px 0;
    }

    .empty-state p {
      color: #666;
      margin: 8px 0;
    }

    .secondary-text {
      font-size: 0.95rem;
      color: #999;
    }

    .progress-stats-header {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 15px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      border-left: 4px solid #5DADE2;
    }

    .stat-card.total-duration {
      border-left-color: #5DADE2;
    }

    .stat-card.total-workouts {
      border-left-color: #2E86C1;
    }

    .stat-card.avg-difficulty {
      border-left-color: #1F618D;
    }

    .stat-icon {
      font-size: 2rem;
    }

    .stat-content {
      display: flex;
      flex-direction: column;
    }

    .stat-label {
      color: #999;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .stat-value {
      color: #333;
      font-size: 1.5rem;
      font-weight: 700;
    }

    .progress-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 25px;
    }

    .week-card {
      background: white;
      border-radius: 12px;
      padding: 25px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
      transition: all 0.3s ease;
      border: 1px solid transparent;
    }

    .week-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 40px rgba(93, 173, 226, 0.2);
      border-color: #5DADE2;
    }

    .week-header {
      margin-bottom: 20px;
      padding-bottom: 15px;
      border-bottom: 2px solid #f0f0f0;
    }

    .week-header h3 {
      margin: 0 0 6px 0;
      color: #5DADE2;
      font-size: 1.4rem;
    }

    .week-dates {
      color: #999;
      font-size: 0.9rem;
    }

    .stats-container {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .stat-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
    }

    .stat-item {
      display: flex;
      gap: 10px;
      align-items: center;
      padding: 12px;
      background: #f8f9ff;
      border-radius: 8px;
    }

    .stat-item .icon {
      font-size: 1.5rem;
    }

    .stat-text {
      display: flex;
      flex-direction: column;
    }

    .stat-text .label {
      color: #999;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .stat-text .value {
      color: #333;
      font-weight: 700;
      font-size: 1.1rem;
    }

    .metric-block {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .metric-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .metric-label {
      color: #666;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .metric-value {
      font-weight: 700;
      font-size: 1rem;
    }

    .metric-value-na {
      color: #ccc;
      font-size: 0.9rem;
      font-style: italic;
    }

    .difficulty-low { color: #28a745; }
    .difficulty-medium { color: #ffc107; }
    .difficulty-high { color: #dc3545; }

    .fatigue-low { color: #28a745; }
    .fatigue-medium { color: #ffc107; }
    .fatigue-high { color: #dc3545; }

    .progress-bar {
      height: 6px;
      background-color: #e9ecef;
      border-radius: 3px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      transition: width 0.4s ease;
    }

    .difficulty-fill {
      background: linear-gradient(90deg, #28a745, #ffc107, #dc3545);
    }

    .fatigue-fill {
      background: linear-gradient(90deg, #667eea, #764ba2);
    }

    .alert {
      background: white;
      border-radius: 12px;
      padding: 16px 20px;
      margin-top: 20px;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }

    .alert-danger {
      border-left: 4px solid #dc3545;
    }

    .alert-icon {
      font-size: 1.3rem;
    }

    .progress-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
}

/* Ista ikonica kao na Home */
.feature-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  color: white;
}

.feature-icon.progress {
  background: linear-gradient(135deg, #4ECDC4, #44A08D);
}

    /* Responsive */
    @media (max-width: 768px) {
      .progress-container {
        padding: 20px 15px;
      }

      .progress-header h1 {
        font-size: 2rem;
      }

      .date-selector-card {
        flex-direction: column;
        align-items: stretch;
      }

      .date-selector-card .form-group {
        width: 100%;
      }

      .progress-stats-header {
        grid-template-columns: 1fr;
      }

      .progress-grid {
        grid-template-columns: 1fr;
      }

      .stat-row {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ProgressComponent implements OnInit {
  weeklyProgress: WeeklyProgress[] = [];
  years: number[] = [];
  months: MonthOption[] = [];

  isLoading = false;
  isLoadingDates = true;
  errorMessage = '';

  selectedMonth = new Date().getMonth() + 1;
  selectedYear = new Date().getFullYear();

  constructor(private trainingService: TrainingService) { }

  ngOnInit(): void {
    this.loadAvailableDates();
        }

  private loadAvailableDates(): void {
    this.isLoadingDates = true;

    this.trainingService.getAvailableDates().subscribe({
      next: (data: AvailableDates) => {
        this.years = data.years;
        this.months = data.months;

          if (this.years.includes(this.selectedYear)) {
          } else {
          this.selectedYear = this.years[this.years.length - 1] || this.selectedYear;
        }

        this.isLoadingDates = false;
        this.loadProgress();
      },
      error: (error) => {
        console.error('Error loading available dates:', error);
        this.errorMessage = 'Failed to load available dates.';
        this.isLoadingDates = false;
      }
    });
  }

  loadProgress(): void {
    if (this.isLoadingDates) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.trainingService.getMonthlyProgress(this.selectedYear, this.selectedMonth).subscribe({
      next: (data) => {
        this.weeklyProgress = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading progress:', error);
        this.errorMessage = 'Failed to load progress data.';
        this.isLoading = false;
      }
    });
  }

  getSelectedMonthName(): string {
    const month = this.months.find(m => m.value === this.selectedMonth);
    return month?.label || '';
  }

  formatDateRange(startDate: string, endDate: string): string {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const formatter = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric'
    });

    return `${formatter.format(start)} - ${formatter.format(end)}`;
  }

  getDifficultyLevel(difficulty: number): string {
    if (difficulty <= 3) return 'low';
    if (difficulty <= 6) return 'medium';
    return 'high';
  }

  getFatigueLevel(fatigue: number | null | undefined): string {
    if (!fatigue) return 'low';
    if (fatigue <= 3) return 'low';
    if (fatigue <= 6) return 'medium';
    return 'high';
  }

  getTotalDuration(): number {
    return this.weeklyProgress.reduce((sum, week) => sum + week.totalDuration, 0);
  }

  getTotalWorkouts(): number {
    return this.weeklyProgress.reduce((sum, week) => sum + week.trainingCount, 0);
  }

  getAverageDifficulty(): string {
    if (this.weeklyProgress.length === 0) return '0';
    const avg = this.weeklyProgress.reduce((sum, week) => sum + week.averageDifficulty, 0) / this.weeklyProgress.length;
    return avg.toFixed(1);
  }
}
