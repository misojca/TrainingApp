import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TrainingService } from '../../../core/services/training.service';
import { WeeklyProgress, AvailableDates, MonthOption } from '../../../core/models/training.model';

@Component({
  selector: 'app-progress',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="progress-container">
      <h2>Monthly Progress</h2>

      @if (isLoadingDates) {
        <div class="loading">Loading available dates...</div>
      } @else {
        <div class="date-selector">
          <div class="form-group">
            <label for="month">Month:</label>
            <select id="month" [(ngModel)]="selectedMonth" (change)="loadProgress()" [disabled]="isLoading">
              @for (month of months; track month.value) {
                <option [value]="month.value">{{ month.label }}</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label for="year">Year:</label>
            <select id="year" [(ngModel)]="selectedYear" (change)="loadProgress()" [disabled]="isLoading">
              @for (year of years; track year) {
                <option [value]="year">{{ year }}</option>
              }
            </select>
          </div>
        </div>

        @if (isLoading) {
          <div class="loading">Loading progress...</div>
        } @else if (weeklyProgress.length === 0) {
          <div class="empty-state">
            <p>No trainings found for {{ getSelectedMonthName() }} {{ selectedYear }}.</p>
            <p>Start logging your workouts to see progress!</p>
          </div>
        } @else {
          <div class="progress-grid">
            @for (week of weeklyProgress; track week.weekNumber) {
              <div class="week-card">
                <h3>Week {{ week.weekNumber }}</h3>
                <p class="week-dates">{{ formatDateRange(week.startDate, week.endDate) }}</p>
                
                <div class="stats">
                  <div class="stat">
                    <span class="label">Total Duration:</span>
                    <span class="value">{{ week.totalDuration }} min</span>
                  </div>
                  <div class="stat">
                    <span class="label">Workouts:</span>
                    <span class="value">{{ week.trainingCount }}</span>
                  </div>
                  <div class="stat">
                    <span class="label">Avg Difficulty:</span>
                    <span class="value difficulty-{{ getDifficultyLevel(week.averageDifficulty) }}">
                      {{ week.averageDifficulty | number:'1.1-1' }}/10
                    </span>
                  </div>
                  <div class="stat">
                    <span class="label">Avg Fatigue:</span>
                    @if (week.averageFatigue !== null && week.averageFatigue !== undefined) {
                      <span class="value fatigue-{{ getFatigueLevel(week.averageFatigue) }}">
                        {{ week.averageFatigue | number:'1.1-1' }}/10
                      </span>
                    } @else {
                      <span class="value">-</span>
                    }
                  </div>
                </div>

                <!-- Progress bars -->
                <div class="progress-bars">
                  <div class="progress-item">
                    <span class="progress-label">Difficulty</span>
                    <div class="progress-bar">
                      <div class="progress-fill difficulty" [style.width.%]="(week.averageDifficulty / 10) * 100"></div>
                    </div>
                  </div>
                  <div class="progress-item">
                    <span class="progress-label">Fatigue</span>
                    <div class="progress-bar">
                      <div class="progress-fill fatigue" [style.width.%]="(week.averageFatigue !== null && week.averageFatigue !== undefined) ? (week.averageFatigue / 10) * 100 : 0"></div>
                    </div>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      }

      @if (errorMessage) {
        <div class="alert alert-danger">{{ errorMessage }}</div>
      }
    </div>
  `,
  styles: [`
    .progress-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    h2 {
      color: #333;
      margin-bottom: 30px;
      font-size: 2rem;
    }

    .date-selector {
      display: flex;
      gap: 20px;
      margin-bottom: 30px;
      flex-wrap: wrap;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
      font-weight: bold;
      color: #333;
    }

    .form-group select {
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 1rem;
      min-width: 120px;
    }

    .form-group select:disabled {
      background-color: #f5f5f5;
      cursor: not-allowed;
    }

    .loading {
      text-align: center;
      padding: 40px;
      color: #666;
      font-size: 1.1rem;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      background: #f9f9f9;
      border-radius: 8px;
      border: 2px dashed #ddd;
    }

    .empty-state p {
      color: #666;
      margin-bottom: 10px;
    }

    .progress-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
    }

    .week-card {
      background: white;
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      transition: transform 0.3s, box-shadow 0.3s;
    }

    .week-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0,0,0,0.15);
    }

    .week-card h3 {
      color: #007bff;
      margin: 0 0 4px 0;
      font-size: 1.3rem;
    }

    .week-dates {
      color: #666;
      font-size: 0.9rem;
      margin: 0 0 20px 0;
    }

    .stats {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 20px;
    }

    .stat {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .stat .label {
      color: #666;
      font-size: 0.9rem;
    }

    .stat .value {
      font-weight: bold;
      color: #333;
    }

    .difficulty-low { color: #28a745; }
    .difficulty-medium { color: #ffc107; }
    .difficulty-high { color: #dc3545; }

    .fatigue-low { color: #28a745; }
    .fatigue-medium { color: #ffc107; }
    .fatigue-high { color: #dc3545; }

    .progress-bars {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .progress-item {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .progress-label {
      font-size: 0.9rem;
      color: #666;
      min-width: 60px;
    }

    .progress-bar {
      flex: 1;
      height: 6px;
      background-color: #e9ecef;
      border-radius: 3px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      transition: width 0.3s ease;
    }

    .progress-fill.difficulty {
      background: linear-gradient(90deg, #28a745, #ffc107, #dc3545);
    }

    .progress-fill.fatigue {
      background: linear-gradient(90deg, #28a745, #ffc107, #dc3545);
    }

    .alert {
      margin-top: 20px;
      padding: 12px 16px;
      border-radius: 4px;
    }

    .alert-danger {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    @media (max-width: 768px) {
      .date-selector {
        flex-direction: column;
      }

      .progress-grid {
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
}
