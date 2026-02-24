using Microsoft.EntityFrameworkCore;
using TrainingApp.Server.Data;
using TrainingApp.Server.Models;

namespace TrainingApp.Server.Repositories;

public sealed class TrainingRepository : ITrainingRepository
{
    private readonly AppDbContext _context;

    public TrainingRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<TrainingSession> CreateAsync(TrainingSession entry, CancellationToken ct)
    {
        entry.CreatedAt = DateTime.UtcNow;
        await _context.TrainingSessions.AddAsync(entry, ct);
        await _context.SaveChangesAsync(ct);
        return entry;
    }

    public async Task<TrainingSession?> GetByIdAsync(int id, CancellationToken ct)
    {
        return await _context.TrainingSessions
            .FirstOrDefaultAsync(t => t.Id == id, ct);
    }

    public async Task<List<TrainingSession>> GetByUserAsync(string userId, CancellationToken ct)
    {
        return await _context.TrainingSessions
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.TrainingDate)
            .ToListAsync(ct);
    }

    public async Task<List<TrainingSession>> GetByUserAndDateRangeAsync(
        string userId, 
        DateTime from, 
        DateTime to, 
        CancellationToken ct)
    {
        return await _context.TrainingSessions
            .Where(t => t.UserId == userId && t.TrainingDate >= from && t.TrainingDate <= to)
            .OrderByDescending(t => t.TrainingDate)
            .ToListAsync(ct);
    }

    public async Task<TrainingSession> UpdateAsync(TrainingSession entry, CancellationToken ct)
    {
        _context.TrainingSessions.Update(entry);
        await _context.SaveChangesAsync(ct);
        return entry;
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken ct)
    {
        var entry = await GetByIdAsync(id, ct);
        if (entry is null)
            return false;

        _context.TrainingSessions.Remove(entry);
        await _context.SaveChangesAsync(ct);
        return true;
    }

    public async Task SaveChangesAsync(CancellationToken ct)
    {
        await _context.SaveChangesAsync(ct);
    }
}