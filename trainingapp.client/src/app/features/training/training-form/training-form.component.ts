import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { TrainingService } from '../../../core/services/training.service';
import { ExerciseType, ExerciseTypeLabels, CreateTrainingRequest, TrainingResponse } from '../../../core/models/training.model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-training-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="form-container">
      <div class="form-card">
        <div class="form-header">
          <i class="fas fa-plus-circle"></i>
          <h2>{{ isEdit ? 'Edit Training' : 'Log New Training' }}</h2>
        </div>

        @if (errorMessage) {
          <div class="alert alert-danger">
            <i class="fas fa-exclamation-circle"></i> {{ errorMessage }}
          </div>
        }

        <form [formGroup]="trainingForm" (ngSubmit)="onSubmit()">
          <!-- Date and Time -->
          <div class="form-group">
            <label for="trainingDate">
              <i class="fas fa-calendar-alt"></i> Date & Time
            </label>
            <input
              type="datetime-local"
              id="trainingDate"
              formControlName="trainingDate"
              class="form-control"
              required
            />
            @if (trainingForm.get('trainingDate')?.hasError('required')) {
              <small class="error">
                <i class="fas fa-times-circle"></i> Date and time are required
              </small>
            }
          </div>

          <!-- Exercise Type -->
          <div class="form-group">
            <label for="exerciseType">
              <i class="fas fa-heartbeat"></i> Exercise Type
            </label>
            <select
              id="exerciseType"
              formControlName="exerciseType"
              class="form-control"
              required
            >
              <option value="">Select exercise type</option>
              @for (type of exerciseTypes; track type) {
                <option [value]="type">{{ getExerciseLabel(type) }}</option>
              }
            </select>
            @if (trainingForm.get('exerciseType')?.hasError('required')) {
              <small class="error">
                <i class="fas fa-times-circle"></i> Exercise type is required
              </small>
            }
          </div>

          <!-- Duration -->
          <div class="form-group">
            <label for="duration">
              <i class="fas fa-hourglass-half"></i> Duration (minutes)
              <span class="value">{{ trainingForm.get('duration')?.value || 0 }}</span>
            </label>
            <input
              type="number"
              id="duration"
              formControlName="duration"
              class="form-control"
              min="1"
              max="600"
              required
            />
            @if (trainingForm.get('duration')?.hasError('required')) {
              <small class="error">
                <i class="fas fa-times-circle"></i> Duration is required
              </small>
            }
            @if (trainingForm.get('duration')?.hasError('min')) {
              <small class="error">
                <i class="fas fa-times-circle"></i> Duration must be at least 1 minute
              </small>
            }
          </div>

          <!-- Calories Burned -->
          <div class="form-group">
            <label for="caloriesBurned">
              <i class="fas fa-fire"></i> Calories Burned
              <span class="value">{{ trainingForm.get('caloriesBurned')?.value || 0 }}</span>
            </label>
            <input
              type="number"
              id="caloriesBurned"
              formControlName="caloriesBurned"
              class="form-control"
              min="0"
              max="5000"
              required
            />
            @if (trainingForm.get('caloriesBurned')?.hasError('required')) {
              <small class="error">
                <i class="fas fa-times-circle"></i> Calories burned is required
              </small>
            }
          </div>

          <!-- Difficulty Level (Slider) -->
          <div class="form-group slider-group">
            <label for="difficulty">
              <i class="fas fa-dumbbell"></i> Training Difficulty
              <span class="slider-value">{{ trainingForm.get('difficulty')?.value || 5 }} / 10</span>
            </label>
            <input
              type="range"
              id="difficulty"
              formControlName="difficulty"
              class="slider"
              min="1"
              max="10"
              required
            />
            <div class="slider-labels">
              <span>Easy</span>
              <span>Moderate</span>
              <span>Hard</span>
            </div>
          </div>

          <!-- Fatigue Level (Slider) -->
          <div class="form-group slider-group">
            <label for="fatigue">
              <i class="fas fa-tired"></i> Fatigue Level
              @if (trainingForm.get('fatigue')?.value !== null && trainingForm.get('fatigue')?.value !== undefined) {
                <span class="slider-value">{{ trainingForm.get('fatigue')?.value }} / 10</span>
              } @else {
                <span class="slider-value">- / 10</span>
              }
              @if (isFutureTraining()) {
                <span class="disabled-note">
                  <i class="fas fa-info-circle"></i> Not applicable for future trainings
                </span>
              }
            </label>
            <input
              type="range"
              id="fatigue"
              formControlName="fatigue"
              class="slider"
              min="1"
              max="10"
              [disabled]="isFutureTraining()"
              required
            />
            <div class="slider-labels">
              <span>Fresh</span>
              <span>Moderate</span>
              <span>Exhausted</span>
            </div>
          </div>

          <!-- Notes -->
          <div class="form-group">
            <label for="notes">
              <i class="fas fa-sticky-note"></i> Notes (Optional)
            </label>
            <textarea
              id="notes"
              formControlName="notes"
              class="form-control"
              rows="4"
              placeholder="Add any additional notes about your training..."
            ></textarea>
          </div>

          <!-- Buttons -->
          <div class="form-buttons">
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="!trainingForm.valid || isSubmitting"
            >
              <i class="fas fa-save"></i>
              @if (isSubmitting) {
                <span>Saving...</span>
              } @else {
                <span>{{ isEdit ? 'Update Training' : 'Log Training' }}</span>
              }
            </button>
            <a routerLink="/trainings" class="btn btn-secondary">
              <i class="fas fa-times"></i> Cancel
            </a>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    * {
      box-sizing: border-box;
    }

    :host {
      box-sizing: border-box;
    }

    .form-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 80vh;
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .form-card {
      background: white;
      padding: 40px;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
      width: 100%;
      max-width: 600px;
    }

    .form-header {
      display: flex;
      align-items: center;
      gap: 15px;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 2px solid #e0e0e0;
    }

    .form-header i {
      font-size: 2.5rem;
      color: #667eea;
    }

    h2 {
      margin: 0;
      color: #333;
      font-size: 1.8rem;
      font-weight: 700;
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

    .alert i {
      font-size: 1.1rem;
      flex-shrink: 0;
    }

    .form-group {
      margin-bottom: 24px;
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
      color: #667eea;
    }

    .value {
      float: right;
      color: #667eea;
      font-weight: bold;
    }

    .form-control {
      width: 100%;
      padding: 12px 14px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 1rem;
      font-family: inherit;
      transition: all 0.3s ease;
      box-sizing: border-box;
    }

    .form-control:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .error {
      display: flex;
      align-items: center;
      gap: 6px;
      color: #FF6B6B;
      font-size: 0.85rem;
      margin-top: 6px;
    }

    .error i {
      font-size: 0.8rem;
      flex-shrink: 0;
    }

    .disabled-note {
      display: flex;
      align-items: center;
      gap: 6px;
      color: #ff9800;
      font-size: 0.85rem;
      font-weight: normal;
      margin-top: 6px;
    }

    .disabled-note i {
      font-size: 0.8rem;
    }

    .slider-group {
      margin-bottom: 32px;
    }

    .slider {
      width: 100%;
      height: 8px;
      border-radius: 4px;
      background: linear-gradient(to right, #4ECDC4 0%, #FFB347 50%, #FF6B6B 100%);
      outline: none;
      -webkit-appearance: none;
      appearance: none;
      margin-top: 10px;
      box-sizing: border-box;
    }

    .slider:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      background: linear-gradient(to right, #c3e6cb, #ffeaa7, #f5c6cb);
    }

    .slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #667eea;
      cursor: pointer;
      box-shadow: 0 2px 6px rgba(102, 126, 234, 0.4);
      border: 2px solid white;
      transition: all 0.2s ease;
    }

    .slider::-webkit-slider-thumb:hover {
      transform: scale(1.1);
      box-shadow: 0 4px 8px rgba(102, 126, 234, 0.6);
    }

    .slider::-moz-range-thumb {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #667eea;
      cursor: pointer;
      border: 2px solid white;
      box-shadow: 0 2px 6px rgba(102, 126, 234, 0.4);
      transition: all 0.2s ease;
    }

    .slider::-moz-range-thumb:hover {
      transform: scale(1.1);
      box-shadow: 0 4px 8px rgba(102, 126, 234, 0.6);
    }

    .slider-value {
      float: right;
      color: #667eea;
      font-weight: bold;
      font-size: 1rem;
    }

    .slider-labels {
      display: flex;
      justify-content: space-between;
      margin-top: 6px;
      font-size: 0.8rem;
      color: #999;
    }

    textarea {
      resize: vertical;
      box-sizing: border-box;
    }

    .form-buttons {
      display: flex;
      gap: 12px;
      margin-top: 30px;
      justify-content: flex-end;
    }

    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      text-align: center;
      transition: all 0.3s ease;
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .btn i {
      font-size: 1.1rem;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      flex: 1;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
    }

    .btn-primary:active:not(:disabled) {
      transform: translateY(0);
    }

    .btn-primary:disabled {
      background: #ccc;
      cursor: not-allowed;
      opacity: 0.6;
    }

    .btn-secondary {
      background-color: #f0f0f0;
      color: #333;
      min-width: 100px;
    }

    .btn-secondary:hover {
      background-color: #e0e0e0;
      transform: translateY(-2px);
    }

    @media (max-width: 600px) {
      .form-card {
        padding: 20px;
      }

      .form-header {
        flex-direction: column;
        align-items: flex-start;
        text-align: left;
      }

      .form-header i {
        font-size: 2rem;
      }

      h2 {
        font-size: 1.5rem;
      }

      .form-buttons {
        flex-direction: column;
      }

      .btn {
        width: 100%;
        justify-content: center;
      }

      .btn-secondary {
        min-width: auto;
      }
    }
  `]
})
export class TrainingFormComponent implements OnInit, OnDestroy {
  trainingForm!: FormGroup;
  isEdit = false;
  isSubmitting = false;
  errorMessage = '';
  exerciseTypes = Object.values(ExerciseType).filter(v => typeof v === 'number') as ExerciseType[];
  private trainingId: number | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private trainingService: TrainingService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEdit = true;
        this.trainingId = parseInt(params['id'], 10);
        if (this.trainingId && !isNaN(this.trainingId)) {
          this.loadTraining(this.trainingId);
        } else {
          this.errorMessage = 'Invalid training ID';
        }
      }
    });

    this.trainingForm.get('trainingDate')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.updateFatigueState();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateFatigueState(): void {
    const fatigueControl = this.trainingForm.get('fatigue');
    if (this.isFutureTraining()) {
      fatigueControl?.disable({ emitEvent: false });
      fatigueControl?.setValue(null, { emitEvent: false });
    } else {
      fatigueControl?.enable({ emitEvent: false });
    }
  }

  private initializeForm(): void {
    this.trainingForm = this.fb.group({
      trainingDate: ['', Validators.required],
      exerciseType: ['', Validators.required],
      duration: ['', [Validators.required, Validators.min(1), Validators.max(600)]],
      caloriesBurned: ['', [Validators.required, Validators.min(0), Validators.max(5000)]],
      difficulty: [5, [Validators.required, Validators.min(1), Validators.max(10)]],
      fatigue: [null, [Validators.min(1), Validators.max(10)]],
      notes: ['']
    });
  }

  private loadTraining(id: number): void {
    this.trainingService.getTraining(id).subscribe({
      next: (training) => {
        this.trainingForm.patchValue({
          trainingDate: this.formatDateForInput(training.trainingDate),
          exerciseType: training.exerciseType,
          duration: training.duration,
          caloriesBurned: training.caloriesBurned,
          difficulty: training.difficulty,
          fatigue: training.fatigue,
          notes: training.notes
        });
        this.updateFatigueState();
      },
      error: (error) => {
        this.errorMessage = 'Failed to load training. Please try again.';
        console.error('Error loading training:', error);
      }
    });
  }

  onSubmit(): void {
    if (!this.trainingForm.valid && !this.isFutureTraining()) {
      return;
    }

    const controlsToValidate = Object.keys(this.trainingForm.controls).filter(
      key => key !== 'fatigue' || !this.isFutureTraining()
    );

    const isFormValid = controlsToValidate.every(key => {
      const control = this.trainingForm.get(key);
      return control?.valid || false;
    });

    if (!isFormValid) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const formValue = this.trainingForm.getRawValue(); 
    const trainingDate = new Date(formValue.trainingDate);

    const fatigueValue = trainingDate > new Date() ? null : parseInt(formValue.fatigue);

    const request: CreateTrainingRequest = {
      trainingDate: trainingDate.toISOString(),
      exerciseType: parseInt(formValue.exerciseType),
      duration: parseInt(formValue.duration),
      caloriesBurned: parseInt(formValue.caloriesBurned),
      difficulty: parseInt(formValue.difficulty),
      fatigue: fatigueValue,
      notes: formValue.notes || undefined
    };

    const operation = this.isEdit && this.trainingId
      ? this.trainingService.updateTraining(this.trainingId, request)
      : this.trainingService.createTraining(request);

    operation.subscribe({
      next: () => {
        this.router.navigate(['/trainings']);
      },
      error: (error) => {
        this.isSubmitting = false;
        this.errorMessage = error.error?.message || 'Failed to save training. Please try again.';
        console.error('Error saving training:', error);
      }
    });
  }

  getExerciseLabel(type: ExerciseType): string {
    return ExerciseTypeLabels[type];
  }

  isFutureTraining(): boolean {
    const trainingDateValue = this.trainingForm.get('trainingDate')?.value;
    if (!trainingDateValue) {
      return false;
    }
    const trainingDate = new Date(trainingDateValue);
    return trainingDate > new Date();
  }

  private formatDateForInput(dateString: string): string {
    const date = new Date(dateString);
    return date.toISOString().slice(0, 16);
  }
}
