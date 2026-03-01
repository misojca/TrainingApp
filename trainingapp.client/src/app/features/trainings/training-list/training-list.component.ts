import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TrainingService } from '../../../core/services/training.service';
import { AuthService } from '../../../core/services/auth.service';
import { TrainingResponse, ExerciseTypeLabels } from '../../../core/models/training.model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-training-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="training-container">
      <div class="header-section">
        <div class="header">
          <div class="header-content">
            <i class="fas fa-dumbbell"></i>
            <div>
              <h1>My Trainings</h1>
              <p>Track your fitness progress</p>
            </div>
          </div>
          <a routerLink="/training/new" class="btn btn-primary">
            <i class="fas fa-plus-circle"></i> Log New Training
          </a>
        </div>
      </div>

      @if (isLoading) {
        <div class="loading">
          <i class="fas fa-spinner fa-spin"></i> Loading trainings...
        </div>
      } @else if (trainings.length === 0) {
        <div class="empty-state">
          <i class="fas fa-inbox"></i>
          <h3>No trainings logged yet</h3>
          <p>Start tracking your fitness journey today!</p>
          <a routerLink="/training/new" class="btn btn-primary">
            <i class="fas fa-plus-circle"></i> Log Your First Training
          </a>
        </div>
      } @else {
        <div class="trainings-table">
          <table>
            <thead>
              <tr>
                <th><i class="fas fa-calendar"></i> Date & Time</th>
                <th><i class="fas fa-heartbeat"></i> Type</th>
                <th><i class="fas fa-hourglass-half"></i> Duration</th>
                <th><i class="fas fa-fire"></i> Calories</th>
                <th><i class="fas fa-dumbbell"></i> Difficulty</th>
                <th><i class="fas fa-tired"></i> Fatigue</th>
                <th><i class="fas fa-sticky-note"></i> Notes</th>
                <th><i class="fas fa-tools"></i> Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (training of trainings; track training.id) {
                <tr [ngClass]="getTrainingRowClass(training)">
                  <td>
                    @if (isPastTraining(training.trainingDate)) {
                      <i class="fas fa-check-circle" style="color: #4ECDC4; margin-right: 8px;"></i>
                    } @else {
                      <i class="fas fa-clock" style="color: #FFB347; margin-right: 8px;"></i>
                    }
                    {{ formatDate(training.trainingDate) }}
                  </td>
                  <td>
                    <span class="exercise-badge" [class]="getExerciseClass(training.exerciseType)">
                      <i [class]="getExerciseIcon(training.exerciseType)" style="margin-right: 6px;"></i>
                      {{ getExerciseLabel(training.exerciseType) }}
                    </span>
                  </td>
                  <td>
                    <i class="fas fa-hourglass-end" style="color: #5DADE2; margin-right: 6px;"></i>
                    {{ training.duration }} <span class="unit">min</span>
                  </td>
                  <td>
                    <i class="fas fa-fire" style="color: #FF6B6B; margin-right: 6px;"></i>
                    {{ training.caloriesBurned }} <span class="unit">cal</span>
                  </td>
                  <td>
                    <span class="difficulty-badge" [class]="getDifficultyClass(training.difficulty)">
                      <i class="fas fa-star" style="margin-right: 4px;"></i>
                      {{ training.difficulty }}/10
                    </span>
                  </td>
                  <td>
                    @if (training.fatigue !== null && training.fatigue !== undefined) {
                      <span class="fatigue-badge" [class]="getFatigueClass(training.fatigue)">
                        <i class="fas fa-battery-half" style="margin-right: 4px;"></i>
                        {{ training.fatigue }}/10
                      </span>
                    } @else {
                      <span class="no-data">
                        <i class="fas fa-minus-circle" style="color: #ccc; margin-right: 4px;"></i>
                        -
                      </span>
                    }
                  </td>
                  <td class="notes-cell">
                    @if (training.notes && training.notes.length > 0) {
                      <span class="notes-preview" [title]="training.notes">
                        <i class="fas fa-sticky-note" style="color: #FFB347; margin-right: 6px;"></i>
                        {{ training.notes.length > 30 ? training.notes.slice(0, 30) + '...' : training.notes }}
                      </span>
                    } @else {
                      <span class="no-notes">
                        <i class="fas fa-ban" style="color: #ccc; margin-right: 4px;"></i>
                      </span>
                    }
                  </td>
                  <td class="actions-cell">
                    <a [routerLink]="['/training', training.id, 'edit']" class="btn-icon edit-btn" title="Edit">
                      <i class="fas fa-edit"></i>
                    </a>
                    <button (click)="deleteTraining(training.id)" class="btn-icon delete-btn" title="Delete">
                      <i class="fas fa-trash-alt"></i>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="summary">
          <div class="summary-card">
            <div class="summary-item">
              <i class="fas fa-dumbbell fa-2x"></i>
              <div>
                <p class="value">{{ trainings.length }}</p>
                <p class="label">Trainings</p>
              </div>
            </div>
            <div class="summary-item">
              <i class="fas fa-hourglass-end fa-2x"></i>
              <div>
                <p class="value">{{ getTotalDuration() }}</p>
                <p class="label">Minutes</p>
              </div>
            </div>
            <div class="summary-item">
              <i class="fas fa-fire fa-2x"></i>
              <div>
                <p class="value">{{ getTotalCalories() }}</p>
                <p class="label">Calories</p>
              </div>
            </div>
          </div>
        </div>
      }

      @if (errorMessage) {
        <div class="alert alert-danger">
          <i class="fas fa-exclamation-circle"></i> {{ errorMessage }}
        </div>
      }
    </div>
  `,
  styles: [`
    * {
      box-sizing: border-box;
    }

    .training-container {
      min-height: 100vh;
      padding: 0;
      margin: 0;
      background: #ffffff;
    }

    .header-section {
      background: linear-gradient(135deg, #5DADE2 0%, #2E86C1 100%);
      padding: 40px 20px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .header {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 15px;
      color: white;
    }

    .header-content i {
      font-size: 2.5rem;
    }

    .header h1 {
      color: white;
      margin: 0;
      font-size: 2rem;
      font-weight: 700;
    }

    .header p {
      color: rgba(255, 255, 255, 0.9);
      margin: 5px 0 0 0;
      font-size: 0.95rem;
    }

    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 8px;
      text-decoration: none;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      text-align: center;
      transition: all 0.3s ease;
      font-weight: 600;
      white-space: nowrap;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .btn-primary {
      background: linear-gradient(135deg, #5DADE2 0%, #2E86C1 100%);
      color: white;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(93, 173, 226, 0.4);
    }

    .loading {
      text-align: center;
      padding: 60px 20px;
      color: white;
      font-size: 1.1rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .loading i {
      margin-right: 10px;
      font-size: 2rem;
    }

    .empty-state {
      text-align: center;
      padding: 80px 20px;
      background: rgba(255, 255, 255, 0.95);
      border-radius: 12px;
      margin: 40px 20px;
      max-width: 500px;
      margin-left: auto;
      margin-right: auto;
    }

    .empty-state i {
      font-size: 4rem;
      color: #667eea;
      margin-bottom: 20px;
    }

    .empty-state h3 {
      color: #333;
      margin: 20px 0 10px 0;
      font-size: 1.5rem;
    }

    .empty-state p {
      color: #666;
      margin: 0 0 30px 0;
      font-size: 0.95rem;
    }

    .trainings-table {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
      margin: 40px 20px;
      max-width: 1200px;
      margin-left: auto;
      margin-right: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.95rem;
    }

    thead {
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
      border-bottom: 2px solid #dee2e6;
    }

    th {
      padding: 16px 12px;
      text-align: left;
      color: #333;
      font-weight: 600;
      white-space: nowrap;
    }

    th i {
      margin-right: 6px;
      color: #5DADE2;
    }

    td {
      padding: 14px 12px;
      border-bottom: 1px solid #dee2e6;
      color: #333;
    }

    tbody tr:hover {
      background-color: #f8f9fa;
    }

    .row-past-training {
      background-color: #fff5f5;
    }

    .row-past-training:hover {
      background-color: #ffe8e8;
    }

    .row-future-training {
      background-color: #f5fff5;
    }

    .row-future-training:hover {
      background-color: #e8ffe8;
    }

    .unit {
      font-size: 0.85rem;
      color: #999;
    }

    .exercise-badge {
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 600;
      color: white;
      display: inline-block;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
    }

    .exercise-cardio {
      background: linear-gradient(135deg, #FF6B6B, #FF8E72);
    }

    .exercise-strength {
      background: linear-gradient(135deg, #FF8A65, #FF7043);
    }

    .exercise-flexibility {
      background: linear-gradient(135deg, #FFB347, #FFA07A);
    }

    .difficulty-badge, .fatigue-badge {
      padding: 6px 10px;
      border-radius: 6px;
      font-size: 0.85rem;
      font-weight: 600;
      color: white;
      display: inline-block;
      text-align: center;
      min-width: 55px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .difficulty-low, .fatigue-low {
      background: linear-gradient(135deg, #4ECDC4, #44A08D);
    }

    .difficulty-medium, .fatigue-medium {
      background: linear-gradient(135deg, #FFB347, #FFA07A);
    }

    .difficulty-high, .fatigue-high {
      background: linear-gradient(135deg, #FF6B6B, #FF8E72);
    }

    .notes-cell {
      max-width: 200px;
    }

    .notes-preview {
      color: #666;
      font-style: italic;
      cursor: help;
    }

    .no-notes {
      color: #ccc;
    }

    .no-data {
      color: #ccc;
      font-style: italic;
    }

    .actions-cell {
      text-align: center;
      white-space: nowrap;
    }

    .btn-icon {
      background: none;
      border: none;
      cursor: pointer;
      font-size: 1.1rem;
      padding: 6px 10px;
      margin: 0 4px;
      transition: all 0.3s ease;
      border-radius: 6px;
    }

    .edit-btn {
      color: #5DADE2;
    }

    .edit-btn:hover {
      background-color: rgba(93, 173, 226, 0.1);
      color: #2E86C1;
    }

    .delete-btn {
      color: #FF6B6B;
    }

    .delete-btn:hover {
      background-color: rgba(255, 107, 107, 0.1);
      color: #C92A2A;
    }

    .summary {
      display: flex;
      justify-content: center;
      margin: 40px 20px;
      max-width: 1200px;
      margin-left: auto;
      margin-right: auto;
    }

    .summary-card {
      background: white;
      padding: 30px;
      border-radius: 12px;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 30px;
      width: 100%;
    }

    .summary-item {
      display: flex;
      align-items: center;
      gap: 15px;
      text-align: left;
    }

    .summary-item i {
      font-size: 2.5rem;
      color: #5DADE2;
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(93, 173, 226, 0.1);
      border-radius: 12px;
    }

    .summary-item .value {
      font-size: 1.6rem;
      font-weight: 700;
      color: #333;
      margin: 0;
    }

    .summary-item .label {
      font-size: 0.85rem;
      color: #666;
      margin: 0;
    }

    .alert {
      margin: 20px;
      padding: 16px 20px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 12px;
      max-width: 1200px;
      margin-left: auto;
      margin-right: auto;
    }

    .alert-danger {
      background-color: #FFE5E5;
      color: #C92A2A;
      border: 1px solid #FF6B6B;
    }

    .alert i {
      font-size: 1.2rem;
      flex-shrink: 0;
    }

    @media (max-width: 768px) {
      .header {
        flex-direction: column;
        align-items: stretch;
      }

      .header-content {
        margin-bottom: 15px;
      }

      .btn-primary {
        width: 100%;
        justify-content: center;
      }

      table {
        font-size: 0.85rem;
      }

      th, td {
        padding: 10px 6px;
      }

      .summary-card {
        grid-template-columns: 1fr;
        gap: 15px;
      }

      .trainings-table {
        margin: 20px 10px;
      }
    }
  `]
})
export class TrainingListComponent implements OnInit, OnDestroy {
  trainings: TrainingResponse[] = [];
  isLoading = true;
  errorMessage = '';
  private destroy$ = new Subject<void>();

  constructor(
    private trainingService: TrainingService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.loadTrainings();

    // Očisti treninke kada se korisnik odjavi
    this.authService.currentUser$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(user => {
      if (!user) {
        this.trainings = [];
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadTrainings(): void {
    this.isLoading = true;

    this.trainingService.getUserTrainings().subscribe({
      next: (data) => {
        this.trainings = data.sort((a, b) =>
          new Date(b.trainingDate).getTime() - new Date(a.trainingDate).getTime()
        );
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading trainings:', error);
        this.errorMessage = 'Failed to load trainings. Please try again.';
        this.isLoading = false;
      }
    });
  }

  deleteTraining(id: number): void {
    if (confirm('Are you sure you want to delete this training?')) {
      this.trainingService.deleteTraining(id).subscribe({
        next: () => {
          this.trainings = this.trainings.filter(t => t.id !== id);
        },
        error: (error) => {
          console.error('Error deleting training:', error);
          this.errorMessage = 'Failed to delete training. Please try again.';
        }
      });
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getExerciseLabel(type: number): string {
    return ExerciseTypeLabels[type as keyof typeof ExerciseTypeLabels] || 'Unknown';
  }

  getExerciseClass(type: number): string {
    const classes: Record<number, string> = {
      1: 'exercise-cardio',
      2: 'exercise-strength',
      3: 'exercise-flexibility'
    };
    return classes[type] || '';
  }

  getDifficultyClass(difficulty: number): string {
    if (difficulty <= 3) return 'difficulty-low';
    if (difficulty <= 6) return 'difficulty-medium';
    return 'difficulty-high';
  }

  getFatigueClass(fatigue: number | null | undefined): string {
    if (!fatigue) return '';
    if (fatigue <= 3) return 'fatigue-low';
    if (fatigue <= 6) return 'fatigue-medium';
    return 'fatigue-high';
  }

  getTotalDuration(): number {
    return this.trainings.reduce((sum, training) => sum + training.duration, 0);
  }

  getTotalCalories(): number {
    return this.trainings.reduce((sum, training) => sum + training.caloriesBurned, 0);
  }

  getTrainingRowClass(training: TrainingResponse): string {
    const trainingDate = new Date(training.trainingDate);
    const now = new Date();

    if (trainingDate < now) {
      return 'row-past-training';
    } else {
      return 'row-future-training';
    }
  }

  isPastTraining(trainingDate: string): boolean {
    return new Date(trainingDate) < new Date();
  }

  getExerciseIcon(type: number): string {
    const icons: Record<number, string> = {
      1: 'fas fa-person-running',      // Cardio
      2: 'fas fa-dumbbell',             // Strength
      3: 'fas fa-spa'                   // Flexibility
    };
    return icons[type] || 'fas fa-heartbeat';
  }
}
