namespace TrainingApp.Server.DTOs;

public sealed record RegisterDto(string Email, string Password);
public sealed record LoginDto(string Email, string Password);

public sealed record AuthResponseDto(
    string Token,
    string UserId,
    string Email
);

public sealed record ResendConfirmationDto(string Email);

public sealed record ConfirmEmailDto(
    string UserId,
    string Token
);