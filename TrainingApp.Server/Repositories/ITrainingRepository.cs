using TrainingApp.Server.Models;

namespace TrainingApp.Server.Repositories;

public interface ITrainingRepository
{
    Task<TrainingSession> CreateAsync(TrainingSession entry, CancellationToken ct);
    Task<TrainingSession?> GetByIdAsync(int id, CancellationToken ct);
    Task<List<TrainingSession>> GetByUserAsync(string userId, CancellationToken ct);
    Task<List<TrainingSession>> GetByUserAndDateRangeAsync(
        string userId,
        DateTime from,
        DateTime to,
        CancellationToken ct);
    Task<TrainingSession> UpdateAsync(TrainingSession entry, CancellationToken ct);
    Task<bool> DeleteAsync(int id, CancellationToken ct);
    Task SaveChangesAsync(CancellationToken ct);
}