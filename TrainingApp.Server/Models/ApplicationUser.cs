using Microsoft.AspNetCore.Identity;

namespace TrainingApp.Server.Models;

public sealed class ApplicationUser : IdentityUser
{
    public string? EmailConfirmationToken { get; set; }
    public DateTime? EmailConfirmationTokenExpiry { get; set; }
}