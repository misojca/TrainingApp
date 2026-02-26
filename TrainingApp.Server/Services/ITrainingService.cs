using TrainingApp.Server.DTOs;

namespace TrainingApp.Server.Services;

public interface ITrainingService
{
    Task<TrainingResponseDto> CreateTrainingAsync(
        string userId, 
        CreateTrainingDto dto, 
        CancellationToken ct);
    
    Task<TrainingResponseDto?> GetTrainingAsync(int id, CancellationToken ct);
    
    Task<List<TrainingResponseDto>> GetUserTrainingsAsync(
        string userId, 
        CancellationToken ct);
    
    Task<TrainingResponseDto?> UpdateTrainingAsync(
        int id, 
        string userId, 
        UpdateTrainingDto dto, 
        CancellationToken ct);
    
    Task<bool> DeleteTrainingAsync(int id, string userId, CancellationToken ct);
    
    Task<List<WeeklyProgressDto>> GetMonthlyProgressAsync(
        string userId, 
        int year, 
        int month, 
        CancellationToken ct);

    Task<AvailableDatesDto> GetAvailableDatesAsync(string userId, CancellationToken ct);
}