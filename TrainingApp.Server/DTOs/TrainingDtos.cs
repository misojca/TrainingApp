namespace TrainingApp.Server.DTOs;

public sealed record CreateTrainingDto(
    DateTime TrainingDate,
    int ExerciseType,
    int Duration,
    int CaloriesBurned,
    int Difficulty,
    int Fatigue,
    string? Notes
);

public sealed record UpdateTrainingDto(
    DateTime TrainingDate,
    int ExerciseType,
    int Duration,
    int CaloriesBurned,
    int Difficulty,
    int Fatigue,
    string? Notes
);

public sealed record TrainingResponseDto(
    int Id,
    DateTime TrainingDate,
    int ExerciseType,
    int Duration,
    int CaloriesBurned,
    int Difficulty,
    int Fatigue,
    string? Notes,
    DateTime CreatedAt
);

public sealed record WeeklyProgressDto(
    DateTime WeekStart,
    int TotalDuration,
    int TrainingCount,
    double AverageDifficulty,
    double AverageFatigue
);

public sealed record AvailableDatesDto(
    List<int> Years,
    List<MonthDto> Months
);

public sealed record MonthDto(
    int Value,
    string Label
);