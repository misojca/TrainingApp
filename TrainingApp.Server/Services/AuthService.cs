using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using TrainingApp.Server.DTOs;
using TrainingApp.Server.Models;

namespace TrainingApp.Server.Services;

public sealed class AuthService : IAuthService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IConfiguration _config;
    private readonly IEmailService _emailService;
    private readonly ILogger<AuthService> _logger;

    public AuthService(
        UserManager<ApplicationUser> userManager, 
        IConfiguration config,
        IEmailService emailService,
        ILogger<AuthService> logger)
    {
        _userManager = userManager;
        _config = config;
        _emailService = emailService;
        _logger = logger;
    }

     public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto, CancellationToken ct)
    {
        var generatedToken = GenerateSecureToken();
        _logger.LogInformation($"Generated token for {dto.Email}: '{generatedToken}'");
        _logger.LogInformation($"Token length: {generatedToken.Length}");

        var user = new ApplicationUser 
        { 
            UserName = dto.Email, 
            Email = dto.Email,
            EmailConfirmed = false,
            EmailConfirmationToken = generatedToken,
            EmailConfirmationTokenExpiry = DateTime.UtcNow.AddHours(24)
        };

        var result = await _userManager.CreateAsync(user, dto.Password);

        if (!result.Succeeded)
        {
            var message = string.Join("; ", result.Errors.Select(e => e.Description));
            throw new InvalidOperationException(message);
        }

        _logger.LogInformation($"User created successfully for {dto.Email}");

        await _emailService.SendEmailVerificationAsync(
            user.Email!, 
            user.UserName!, 
            user.EmailConfirmationToken!, 
            ct);

        return await BuildAuthResponseAsync(user);
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto, CancellationToken ct)
    {
        var user = await _userManager.FindByEmailAsync(dto.Email)
                   ?? throw new InvalidOperationException("Invalid credentials.");

        var valid = await _userManager.CheckPasswordAsync(user, dto.Password);
        if (!valid)
        {
            throw new InvalidOperationException("Invalid credentials.");
        }

        if (!user.EmailConfirmed)
        {
            throw new InvalidOperationException("Email is not confirmed. Please check your inbox.");
        }

        return await BuildAuthResponseAsync(user);
    }

    public async Task<bool> ConfirmEmailAsync(string token, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            _logger.LogInformation("Token is null or empty");
            return false;
        }

        _logger.LogInformation($"Received token: '{token}'");
        _logger.LogInformation($"Token length: {token.Length}");

        // Dekoduj token ako je bilo kako enkodiran
        var decodedToken = Uri.UnescapeDataString(token);

        _logger.LogInformation($"Decoded token: '{decodedToken}'");
        _logger.LogInformation($"Decoded token length: {decodedToken.Length}");

        // Pronađi korisnika sa ovim tokenom
        var user = await _userManager.Users
            .FirstOrDefaultAsync(u => u.EmailConfirmationToken == decodedToken, ct);

        if (user is null)
        {
            _logger.LogInformation("No user found with this token");
            return false;
        }

        _logger.LogInformation($"User found: {user.Email}");

        if (user.EmailConfirmationTokenExpiry < DateTime.UtcNow)
        {
            _logger.LogInformation($"Token expired. Expiry: {user.EmailConfirmationTokenExpiry}, Now: {DateTime.UtcNow}");
            return false;
        }

        _logger.LogInformation("Token is valid, confirming email");

        user.EmailConfirmed = true;
        user.EmailConfirmationToken = null;
        user.EmailConfirmationTokenExpiry = null;

        var result = await _userManager.UpdateAsync(user);
        _logger.LogInformation($"Update result: {result.Succeeded}");
        return result.Succeeded;
    }

    public async Task ResendConfirmationEmailAsync(string email, CancellationToken ct)
    {
        var user = await _userManager.FindByEmailAsync(email)
            ?? throw new InvalidOperationException("User not found.");

        if (user.EmailConfirmed)
            throw new InvalidOperationException("Email already confirmed.");

        user.EmailConfirmationToken = GenerateSecureToken();
        user.EmailConfirmationTokenExpiry = DateTime.UtcNow.AddHours(24);
        
        await _userManager.UpdateAsync(user);

        await _emailService.SendEmailVerificationAsync(
            user.Email!, 
            user.UserName!, 
            user.EmailConfirmationToken!, 
            ct);
    }

    private Task<AuthResponseDto> BuildAuthResponseAsync(ApplicationUser user)
    {
        var jwtSection = _config.GetSection("Jwt");
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSection["Key"]!));

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id),
            new Claim(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim("email_confirmed", user.EmailConfirmed.ToString())
        };

        var token = new JwtSecurityToken(
            issuer: jwtSection["Issuer"],
            audience: jwtSection["Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(12),
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
        );

        var tokenString = new JwtSecurityTokenHandler().WriteToken(token);

        return Task.FromResult(new AuthResponseDto(tokenString, user.Id, user.Email ?? string.Empty));
    }

    private static string GenerateSecureToken()
    {
        var randomBytes = new byte[32];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomBytes);
        return Convert.ToBase64String(randomBytes).Replace("+", "-").Replace("/", "_");
    }
}