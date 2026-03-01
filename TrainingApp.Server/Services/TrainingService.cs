using TrainingApp.Server.DTOs;
using TrainingApp.Server.Models;
using TrainingApp.Server.Repositories;

namespace TrainingApp.Server.Services;

public sealed class TrainingService : ITrainingService
{
    private readonly ITrainingRepository _repository;

    public TrainingService(ITrainingRepository repository)
    {
        _repository = repository;
    }

    public async Task<TrainingResponseDto> CreateTrainingAsync(
        string userId, 
        CreateTrainingDto dto, 
        CancellationToken ct)
    {
        ValidateTrainingDto(dto);

        var trainingSession = new TrainingSession
        {
            UserId = userId,
            TrainingDate = dto.TrainingDate,
            ExerciseType = (ExerciseType)dto.ExerciseType,
            Duration = dto.Duration,
            CaloriesBurned = dto.CaloriesBurned,
            Difficulty = dto.Difficulty,
            Fatigue = dto.Fatigue,
            Notes = dto.Notes
        };

        var created = await _repository.CreateAsync(trainingSession, ct);
        return MapToDto(created);
    }

    public async Task<TrainingResponseDto?> GetTrainingAsync(int id, CancellationToken ct)
    {
        var entry = await _repository.GetByIdAsync(id, ct);
        return entry is null ? null : MapToDto(entry);
    }

    public async Task<List<TrainingResponseDto>> GetUserTrainingsAsync(
        string userId, 
        CancellationToken ct)
    {
        var entries = await _repository.GetByUserAsync(userId, ct);
        return entries.Select(MapToDto).ToList();
    }

    public async Task<TrainingResponseDto?> UpdateTrainingAsync(
        int id, 
        string userId, 
        UpdateTrainingDto dto, 
        CancellationToken ct)
    {
        ValidateTrainingDto(dto);

        var entry = await _repository.GetByIdAsync(id, ct);
        if (entry is null || entry.UserId != userId)
            return null;

        entry.TrainingDate = dto.TrainingDate;
        entry.ExerciseType = (ExerciseType)dto.ExerciseType;
        entry.Duration = dto.Duration;
        entry.CaloriesBurned = dto.CaloriesBurned;
        entry.Difficulty = dto.Difficulty;
        entry.Fatigue = dto.Fatigue;
        entry.Notes = dto.Notes;

        var updated = await _repository.UpdateAsync(entry, ct);
        return MapToDto(updated);
    }

    public async Task<bool> DeleteTrainingAsync(int id, string userId, CancellationToken ct)
    {
        var entry = await _repository.GetByIdAsync(id, ct);
        if (entry is null || entry.UserId != userId)
            return false;

        return await _repository.DeleteAsync(id, ct);
    }

    public async Task<List<WeeklyProgressDto>> GetMonthlyProgressAsync(
        string userId, 
        int year, 
        int month, 
        CancellationToken ct)
    {
        var firstDay = new DateTime(year, month, 1);
        var lastDay = firstDay.AddMonths(1).AddDays(-1).AddHours(23).AddMinutes(59).AddSeconds(59);

        var entries = await _repository.GetByUserAndDateRangeAsync(userId, firstDay, lastDay, ct);

        var weeksData = new Dictionary<int, List<TrainingSession>>();

        foreach (var entry in entries)
        {
            var weekNumber = System.Globalization.CultureInfo.CurrentCulture.Calendar
                .GetWeekOfYear(entry.TrainingDate, System.Globalization.CalendarWeekRule.FirstDay, DayOfWeek.Monday);
            
            if (!weeksData.ContainsKey(weekNumber))
                weeksData[weekNumber] = [];

            weeksData[weekNumber].Add(entry);
        }

        return weeksData
            .OrderBy(x => x.Key)
            .Select(week => {
                var weekStart = GetWeekStartDate(year, month, week.Key);
                var weekEnd = weekStart.AddDays(6);
                return new WeeklyProgressDto(
                    WeekNumber: week.Key,
                    StartDate: weekStart,
                    EndDate: weekEnd,
                    TotalDuration: week.Value.Sum(t => t.Duration),
                    TrainingCount: week.Value.Count,
                    AverageDifficulty: week.Value.Average(t => t.Difficulty),
                    AverageFatigue: week.Value.Where(t => t.Fatigue.HasValue).Any() 
                        ? week.Value.Where(t => t.Fatigue.HasValue).Average(t => t.Fatigue.Value)
                        : 0
                );
            })
            .ToList();
    }

    private static void ValidateTrainingDto(CreateTrainingDto dto)
    {
        if (dto.Duration <= 0)
            throw new ArgumentException("Duration must be greater than 0");
        
        if (dto.Difficulty < 1 || dto.Difficulty > 10)
            throw new ArgumentException("Difficulty must be between 1 and 10");
        
        if (dto.Fatigue < 1 || dto.Fatigue > 10)
            throw new ArgumentException("Fatigue must be between 1 and 10");
    }

    private static void ValidateTrainingDto(UpdateTrainingDto dto)
    {
        if (dto.Duration <= 0)
            throw new ArgumentException("Duration must be greater than 0");
        
        if (dto.Difficulty < 1 || dto.Difficulty > 10)
            throw new ArgumentException("Difficulty must be between 1 and 10");
        
        if (dto.Fatigue < 1 || dto.Fatigue > 10)
            throw new ArgumentException("Fatigue must be between 1 and 10");
    }

    private static TrainingResponseDto MapToDto(TrainingSession trainingSession)
    {
        return new TrainingResponseDto(
            Id: trainingSession.Id,
            TrainingDate: trainingSession.TrainingDate,
            ExerciseType: (int)trainingSession.ExerciseType,
            Duration: trainingSession.Duration,
            CaloriesBurned: trainingSession.CaloriesBurned,
            Difficulty: trainingSession.Difficulty,
            Fatigue: trainingSession.Fatigue,
            Notes: trainingSession.Notes,
            CreatedAt: trainingSession.CreatedAt
        );
    }

    private static DateTime GetWeekStartDate(int year, int month, int weekNumber)
    {
        var date = new DateTime(year, month, 1);
        while (System.Globalization.CultureInfo.CurrentCulture.Calendar
            .GetWeekOfYear(date, System.Globalization.CalendarWeekRule.FirstDay, DayOfWeek.Monday) != weekNumber)
        {
            date = date.AddDays(1);
        }
        return date;
    }

    public async Task<AvailableDatesDto> GetAvailableDatesAsync(string userId, CancellationToken ct)
    {
        var trainings = await _repository.GetByUserAsync(userId, ct);
        var currentYear = DateTime.UtcNow.Year;

        if (!trainings.Any())
        {
            return new AvailableDatesDto(
                Years: [currentYear - 1, currentYear, currentYear + 1],
                Months: GetAllMonths()
            );
        }

        var years = trainings
            .Select(t => t.TrainingDate.Year)
            .Distinct()
            .OrderBy(y => y)
            .ToList();

        if (!years.Contains(currentYear))
            years.Add(currentYear);
        if (!years.Contains(currentYear + 1))
            years.Add(currentYear + 1);

        years = years.OrderBy(y => y).ToList();

        return new AvailableDatesDto(
            Years: years,
            Months: GetAllMonths()
        );
    }

    private static List<MonthDto> GetAllMonths()
    {
        return new List<MonthDto>
    {
        new(1, "January"),
        new(2, "February"),
        new(3, "March"),
        new(4, "April"),
        new(5, "May"),
        new(6, "June"),
        new(7, "July"),
        new(8, "August"),
        new(9, "September"),
        new(10, "October"),
        new(11, "November"),
        new(12, "December")
    };
    }
}