namespace TrainingApp.Server.Services;

public interface IEmailService
{
    Task SendEmailVerificationAsync(string email, string userName, string verificationToken, CancellationToken ct = default);
    Task SendPasswordResetAsync(string email, string userName, string resetToken, CancellationToken ct = default);
}