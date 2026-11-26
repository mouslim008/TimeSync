using Microsoft.AspNetCore.Mvc;
using MyTimesheetPlatform.Services.FrontalService.Services;

namespace MyTimesheetPlatform.Services.FrontalService.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AiChatController : ControllerBase
{
    private readonly GeminiService _geminiService;

    public AiChatController(GeminiService geminiService)
    {
        _geminiService = geminiService;
    }

    [HttpPost("message")]
    public async Task<IActionResult> ProcessMessage([FromBody] ChatRequest request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Message))
            return BadRequest("Message cannot be empty.");

        try
        {
            var response = await _geminiService.ProcessChatAsync(request.Message, request.Language, cancellationToken);
            return Ok(new { response });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "An error occurred while processing your request.", details = ex.Message });
        }
    }
}

public class ChatRequest
{
    public string Message { get; set; } = string.Empty;
    public string Language { get; set; } = "en";
}
