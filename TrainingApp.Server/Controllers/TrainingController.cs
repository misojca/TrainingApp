using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TrainingApp.Server.DTOs;
using TrainingApp.Server.Services;

namespace TrainingApp.Server.Controllers;

[ApiController]
[Route("api/trainings")]
[Authorize]
public sealed class TrainingController : ControllerBase
{
    private readonly ITrainingService _service;

    public TrainingController(ITrainingService service)
    {
        _service = service;
    }

    [HttpPost]
    public async Task<ActionResult<TrainingResponseDto>> CreateTraining(
        CreateTrainingDto dto, 
        CancellationToken ct)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId is null)
                return Unauthorized();

            var result = await _service.CreateTrainingAsync(userId, dto, ct);
            return CreatedAtAction(nameof(GetTraining), new { id = result.Id }, result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Internal server error", details = ex.Message });
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<TrainingResponseDto>> GetTraining(int id, CancellationToken ct)
    {
        try
        {
            var result = await _service.GetTrainingAsync(id, ct);
            if (result is null)
                return NotFound();

            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Internal server error", details = ex.Message });
        }
    }

    [HttpGet]
    public async Task<ActionResult<List<TrainingResponseDto>>> GetUserTrainings(CancellationToken ct)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId is null)
                return Unauthorized();

            var result = await _service.GetUserTrainingsAsync(userId, ct);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Internal server error", details = ex.Message });
        }
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<TrainingResponseDto>> UpdateTraining(
        int id, 
        UpdateTrainingDto dto, 
        CancellationToken ct)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId is null)
                return Unauthorized();

            var result = await _service.UpdateTrainingAsync(id, userId, dto, ct);
            if (result is null)
                return NotFound();

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Internal server error", details = ex.Message });
        }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTraining(int id, CancellationToken ct)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId is null)
                return Unauthorized();

            var success = await _service.DeleteTrainingAsync(id, userId, ct);
            if (!success)
                return NotFound();

            return NoContent();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Internal server error", details = ex.Message });
        }
    }

    [HttpGet("progress")]
    public async Task<ActionResult<List<WeeklyProgressDto>>> GetMonthlyProgress(
        [FromQuery] int year, 
        [FromQuery] int month, 
        CancellationToken ct)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId is null)
                return Unauthorized();

            var result = await _service.GetMonthlyProgressAsync(userId, year, month, ct);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Internal server error", details = ex.Message });
        }
    }

    [HttpGet("available-dates")]
    public async Task<ActionResult<AvailableDatesDto>> GetAvailableDates(CancellationToken ct)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId is null)
                return Unauthorized();

            var result = await _service.GetAvailableDatesAsync(userId, ct);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Internal server error", details = ex.Message });
        }
    }
}