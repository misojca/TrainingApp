using TrainingApp.Server.DTOs;

namespace TrainingApp.Server.Services;

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto, CancellationToken ct);
    Task<AuthResponseDto> LoginAsync(LoginDto dto, CancellationToken ct);
    Task<bool> ConfirmEmailAsync(string token, CancellationToken ct);
    Task ResendConfirmationEmailAsync(string email, CancellationToken ct);

}