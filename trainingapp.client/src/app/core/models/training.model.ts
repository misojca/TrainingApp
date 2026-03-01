export enum ExerciseType {
  Cardio = 1,
  Strength = 2,
  Flexibility = 3
}

export const ExerciseTypeLabels: Record<ExerciseType, string> = {
  [ExerciseType.Cardio]: 'Cardio',
  [ExerciseType.Strength]: 'Strength Training',
  [ExerciseType.Flexibility]: 'Flexibility'
};

export interface CreateTrainingRequest {
  trainingDate: string;
  exerciseType: ExerciseType;
  duration: number;
  caloriesBurned: number;
  difficulty: number; 
  fatigue?: number | null;
  notes?: string;
}

export interface TrainingResponse {
  id: number;
  userId: string;
  trainingDate: string;
  exerciseType: ExerciseType;
  duration: number;
  caloriesBurned: number;
  difficulty: number;
  fatigue: number | null;
  notes?: string;
  createdAt: string;
}

export interface WeeklyProgress {
  weekNumber: number;
  startDate: string;
  endDate: string;
  totalDuration: number;
  trainingCount: number;
  averageDifficulty: number;
  averageFatigue: number | null;
}

export interface AvailableDates {
  years: number[];
  months: MonthOption[];
}

export interface MonthOption {
  value: number;
  label: string;
}
