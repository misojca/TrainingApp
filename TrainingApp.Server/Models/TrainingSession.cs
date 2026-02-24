using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;


namespace TrainingApp.Server.Models;
public class TrainingSession
{
    [Key]
    public int Id { get; set; }

    [Required]
    public string UserId { get; set; } = string.Empty;

    [ForeignKey(nameof(UserId))]
    public ApplicationUser? User { get; set; }

    [Required]
    public DateTime TrainingDate { get; set; }

    [Required]
    public ExerciseType ExerciseType { get; set; }

    [Required]
    public int Duration { get; set; }

    [Required]
    public int CaloriesBurned { get; set; }

    [Required]
    [Range(1, 10)]
    public int Difficulty { get; set; }

    [Required]
    [Range(1, 10)]
    public int Fatigue { get; set; }

    public string? Notes { get; set; }

    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;


}

public enum ExerciseType
{
    Cardio = 0,
    Strength = 1,
    Flexibility = 2,
    Other = 3
}



