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
      <div class="header">
        <h1>My Trainings</h1>
        <a routerLink="/training/new" class="btn btn-primary">+ New Training</a>
      </div>
      
      @if (isLoading) {
        <div class="loading">Loading trainings...</div>
      } @else if (trainings.length === 0) {
        <div class="empty-state">
          <h3>No trainings logged yet</h3>
          <p>Start tracking your fitness journey!</p>
          <a routerLink="/training/new" class="btn btn-primary">Log Your First Training</a>
        </div>
      } @else {
        <div class="trainings-table">
          <table>
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Exercise Type</th>
                <th>Duration</th>
                <th>Calories</th>
                <th>Difficulty</th>
                <th>Fatigue</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (training of trainings; track training.id) {
                <tr [ngClass]="getTrainingRowClass(training)">
                  <td>{{ formatDate(training.trainingDate) }}</td>
                  <td>
                    <span class="exercise-badge" [class]="getExerciseClass(training.exerciseType)">
                      {{ getExerciseLabel(training.exerciseType) }}
                    </span>
                  </td>
                  <td>{{ training.duration }} min</td>
                  <td>{{ training.caloriesBurned }} cal</td>
                  <td>
                    <span class="difficulty-badge" [class]="getDifficultyClass(training.difficulty)">
                      {{ training.difficulty }}/10
                    </span>
                  </td>
                  <td>
                    @if (training.fatigue !== null && training.fatigue !== undefined) {
                      <span class="fatigue-badge" [class]="getFatigueClass(training.fatigue)">
                        {{ training.fatigue }}/10
                      </span>
                    } @else {
                      <span class="no-data">-</span>
                    }
                  </td>
                  <td class="notes-cell">
                    @if (training.notes && training.notes.length > 0) {
                      <span class="notes-preview" [title]="training.notes">
                        {{ training.notes.length > 30 ? training.notes.slice(0, 30) + '...' : training.notes }}
                      </span>
                    } @else {
                      <span class="no-notes">-</span>
                    }
                  </td>
                  <td class="actions-cell">
                    <a [routerLink]="['/training', training.id, 'edit']" class="btn-icon edit-btn" title="Edit">
                      ✎
                    </a>
                    <button (click)="deleteTraining(training.id)" class="btn-icon delete-btn" title="Delete">
                      🗑️
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="summary">
          <div class="summary-card">
            <h3>Summary</h3>
            <p><strong>{{ trainings.length }}</strong> trainings logged</p>
            <p><strong>{{ getTotalDuration() }}</strong> minutes total</p>
            <p><strong>{{ getTotalCalories() }}</strong> calories burned</p>
          </div>
        </div>
      }

      @if (errorMessage) {
        <div class="alert alert-danger">{{ errorMessage }}</div>
      }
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
      gap: 20px;
    }

    .header h1 {
      color: #333;
      margin: 0;
      font-size: 2rem;
    }

    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      text-decoration: none;
      cursor: pointer;
      display: inline-block;
      text-align: center;
      transition: background-color 0.3s;
      white-space: nowrap;
    }

    .btn-primary {
      background-color: #007bff;
      color: white;
    }

    .btn-primary:hover {
      background-color: #0056b3;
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

    .empty-state h3 {
      color: #333;
      margin-bottom: 10px;
    }

    .empty-state p {
      color: #666;
      margin-bottom: 20px;
    }

    .trainings-table {
      background: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      margin-bottom: 30px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.95rem;
    }

    thead {
      background-color: #f8f9fa;
    }

    th, td {
      padding: 12px 8px;
      text-align: left;
      border-bottom: 1px solid #dee2e6;
    }

    .row-past-training {
      background-color: #ffebee;
    }

    .row-past-training:hover {
      background-color: #ffcdd2;
    }

    .row-future-training {
      background-color: #e8f5e9;
    }

    .row-future-training:hover {
      background-color: #c8e6c9;
    }

    .exercise-badge {
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 0.85rem;
      font-weight: 500;
      color: white;
      display: inline-block;
    }

    .exercise-cardio {
      background-color: #28a745;
    }

    .exercise-strength {
      background-color: #dc3545;
    }

    .exercise-flexibility {
      background-color: #ffc107;
      color: #333;
    }

    .difficulty-badge, .fatigue-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.85rem;
      font-weight: 500;
      color: white;
      display: inline-block;
      text-align: center;
      min-width: 50px;
    }

    .difficulty-low, .fatigue-low {
      background-color: #28a745;
    }

    .difficulty-medium, .fatigue-medium {
      background-color: #ffc107;
      color: #333;
    }

    .difficulty-high, .fatigue-high {
      background-color: #dc3545;
    }

    .notes-cell {
      max-width: 150px;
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
      font-size: 1.2rem;
      padding: 4px 8px;
      margin: 0 2px;
      transition: opacity 0.3s;
    }

    .edit-btn {
      color: #007bff;
    }

    .delete-btn {
      color: #dc3545;
    }

    .btn-icon:hover {
      opacity: 0.7;
    }

    .summary {
      display: flex;
      justify-content: center;
      margin-top: 30px;
    }

    .summary-card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      text-align: center;
      min-width: 250px;
    }

    .summary-card h3 {
      color: #007bff;
      margin-bottom: 15px;
    }

    .summary-card p {
      margin: 8px 0;
      color: #333;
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
      .header {
        flex-direction: column;
        align-items: stretch;
      }

      .btn-primary {
        width: 100%;
      }

      table {
        font-size: 0.85rem;
      }

      th, td {
        padding: 8px 4px;
      }

      .notes-cell {
        display: none;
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
}
