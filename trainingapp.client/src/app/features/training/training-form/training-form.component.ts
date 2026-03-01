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
        <h2>{{ isEdit ? 'Edit Training' : 'Log New Training' }}</h2>
        
        @if (errorMessage) {
          <div class="alert alert-danger">{{ errorMessage }}</div>
        }

        <form [formGroup]="trainingForm" (ngSubmit)="onSubmit()">
          <!-- Date and Time -->
          <div class="form-group">
            <label for="trainingDate">Date & Time</label>
            <input
              type="datetime-local"
              id="trainingDate"
              formControlName="trainingDate"
              class="form-control"
              required
            />
            @if (trainingForm.get('trainingDate')?.hasError('required')) {
              <small class="error">Date and time are required</small>
            }
          </div>

          <!-- Exercise Type -->
          <div class="form-group">
            <label for="exerciseType">Exercise Type</label>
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
              <small class="error">Exercise type is required</small>
            }
          </div>

          <!-- Duration -->
          <div class="form-group">
            <label for="duration">
              Duration (minutes)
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
              <small class="error">Duration is required</small>
            }
            @if (trainingForm.get('duration')?.hasError('min')) {
              <small class="error">Duration must be at least 1 minute</small>
            }
          </div>

          <!-- Calories Burned -->
          <div class="form-group">
            <label for="caloriesBurned">
              Calories Burned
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
              <small class="error">Calories burned is required</small>
            }
          </div>

          <!-- Difficulty Level (Slider) -->
          <div class="form-group slider-group">
            <label for="difficulty">
              Training Difficulty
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
              Fatigue Level
              @if (trainingForm.get('fatigue')?.value !== null && trainingForm.get('fatigue')?.value !== undefined) {
                <span class="slider-value">{{ trainingForm.get('fatigue')?.value }} / 10</span>
              } @else {
                <span class="slider-value">- / 10</span>
              }
              @if (isFutureTraining()) {
                <span class="disabled-note">(Not applicable for future trainings)</span>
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
            <label for="notes">Notes (Optional)</label>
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
              @if (isSubmitting) {
                <span>Saving...</span>
              } @else {
                <span>{{ isEdit ? 'Update Training' : 'Log Training' }}</span>
              }
            </button>
            <a routerLink="/trainings" class="btn btn-secondary">Cancel</a>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .form-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 80vh;
      padding: 20px;
      background-color: #f5f5f5;
    }

    .form-card {
      background: white;
      padding: 40px;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      width: 100%;
      max-width: 600px;
    }

    h2 {
      margin-bottom: 30px;
      color: #333;
      font-size: 1.8rem;
    }

    .alert {
      padding: 12px 16px;
      margin-bottom: 20px;
      border-radius: 4px;
    }

    .alert-danger {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }

    .form-group {
      margin-bottom: 24px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      color: #333;
      font-weight: 500;
      font-size: 0.95rem;
    }

    .value {
      float: right;
      color: #007bff;
      font-weight: bold;
    }

    .form-control {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 1rem;
      font-family: inherit;
      transition: border-color 0.3s;
    }

    .form-control:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
    }

    .error {
      display: block;
      color: #dc3545;
      font-size: 0.85rem;
      margin-top: 4px;
    }

    .disabled-note {
      display: block;
      color: #ff9800;
      font-size: 0.85rem;
      font-weight: normal;
      margin-top: 4px;
    }

    .slider-group {
      margin-bottom: 32px;
    }

    .slider {
      width: 100%;
      height: 6px;
      border-radius: 3px;
      background: linear-gradient(to right, #28a745, #ffc107, #dc3545);
      outline: none;
      -webkit-appearance: none;
      appearance: none;
    }

    .slider:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      background: linear-gradient(to right, #c3e6cb, #ffeaa7, #f5c6cb);
    }

    .slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #007bff;
      cursor: pointer;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }

    .slider::-moz-range-thumb {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #007bff;
      cursor: pointer;
      border: none;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }

    .slider-value {
      float: right;
      color: #007bff;
      font-weight: bold;
      font-size: 1.1rem;
    }

    .slider-labels {
      display: flex;
      justify-content: space-between;
      margin-top: 6px;
      font-size: 0.8rem;
      color: #666;
    }

    textarea {
      resize: vertical;
    }

    .form-buttons {
      display: flex;
      gap: 12px;
      margin-top: 30px;
      justify-content: flex-end;
    }

    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      font-size: 1rem;
      cursor: pointer;
      text-decoration: none;
      display: inline-block;
      text-align: center;
      transition: background-color 0.3s;
    }

    .btn-primary {
      background-color: #007bff;
      color: white;
      flex: 1;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #0056b3;
    }

    .btn-primary:disabled {
      background-color: #6c757d;
      cursor: not-allowed;
      opacity: 0.6;
    }

    .btn-secondary {
      background-color: #6c757d;
      color: white;
      min-width: 100px;
    }

    .btn-secondary:hover {
      background-color: #545b62;
    }

    @media (max-width: 600px) {
      .form-card {
        padding: 20px;
      }

      .form-buttons {
        flex-direction: column;
      }

      .btn-secondary {
        width: 100%;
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

    // Osluškuj promene na trainingDate i onemogući/omogući fatigue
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
        // Ažuriraj stanje fatigue nakon učitavanja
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

    // Validuj sve osim fatigue ako je u budućnosti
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

    const formValue = this.trainingForm.getRawValue(); // Koristi getRawValue za disabled kontrole
    const trainingDate = new Date(formValue.trainingDate);

    // Ako je trening u budućnosti, postavi fatigue na null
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
