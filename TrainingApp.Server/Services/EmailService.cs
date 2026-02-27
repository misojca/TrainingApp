using System.Net;
using System.Net.Mail;
using Microsoft.Extensions.Options;

namespace TrainingApp.Server.Services;

public sealed class EmailService : IEmailService
{
    private readonly EmailSettings _settings;
    private readonly ILogger<EmailService> _logger;

    public EmailService(IOptions<EmailSettings> settings, ILogger<EmailService> logger)
    {
        _settings = settings.Value;
        _logger = logger;
    }

    public async Task SendEmailVerificationAsync(string email, string userName, string verificationToken, CancellationToken ct = default)
    {
        // URL enkoduj token
        var encodedToken = Uri.EscapeDataString(verificationToken);
        var verificationLink = $"{_settings.FrontendUrl}/verify-email?token={encodedToken}";

        _logger.LogInformation($"Original token: '{verificationToken}'");
        _logger.LogInformation($"Encoded token: '{encodedToken}'");
        _logger.LogInformation($"Verification link: {verificationLink}");

        var subject = "Verifikuj svoj email";
        var body = $@"
            <h2>Hello {userName}!</h2>
            <p>Click on the link below to verify your email:</p>
            <p><a href='{verificationLink}'>Verify email</a></p>

        ";

        await SendEmailAsync(email, subject, body, ct);
    }

    public async Task SendPasswordResetAsync(string email, string userName, string resetToken, CancellationToken ct = default)
    {
        var resetLink = $"{_settings.FrontendUrl}/reset-password?token={resetToken}";

        var subject = "Reset your password";
        var body = $@"
            <h2>Hello {userName}!</h2>
            <p>We accepted your request for password reset:</p>
            <p><a href='{resetLink}'>Reset your passwoed</a></p>
        ";

        await SendEmailAsync(email, subject, body, ct);
    }

    private async Task SendEmailAsync(string toEmail, string subject, string body, CancellationToken ct)
    {
        try
        {
            using var smtpClient = new SmtpClient(_settings.SmtpHost, _settings.SmtpPort)
            {
                EnableSsl = true,
                UseDefaultCredentials = false,
                Credentials = new NetworkCredential(_settings.SmtpUsername, _settings.SmtpPassword)
            };

            var mailMessage = new MailMessage
            {
                From = new MailAddress(_settings.FromEmail, _settings.FromName),
                Subject = subject,
                Body = body,
                IsBodyHtml = true
            };

            mailMessage.To.Add(toEmail);

            await smtpClient.SendMailAsync(mailMessage, ct);
            _logger.LogInformation("Email sent successfully to {Email}", toEmail);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {Email}", toEmail);
            throw;
        }
    }
}

public sealed class EmailSettings
{
    public string SmtpHost { get; set; } = string.Empty;
    public int SmtpPort { get; set; }
    public string SmtpUsername { get; set; } = string.Empty;
    public string SmtpPassword { get; set; } = string.Empty;
    public string FromEmail { get; set; } = string.Empty;
    public string FromName { get; set; } = string.Empty;
    public string FrontendUrl { get; set; } = string.Empty;
}