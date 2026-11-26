using Asp.Versioning;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using MyTimesheetPlatform.ServiceEngines.Management.Identity.Commands;

namespace MyTimesheetPlatform.Services.LateralService.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
[EnableRateLimiting("auth")]
public class AuthController(IMediator mediator) : ControllerBase
{
    /// <summary>
    /// Authenticates a user and generates an access token (JWT).
    /// </summary>
    /// <param name="command">User credentials (Email, Password).</param>
    /// <returns>Returns access and refresh tokens.</returns>
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginCommand command)
    {
        if (command == null)
        {
            return BadRequest();
        }
        command.CallerId = command.Email;
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Logs out the currently authenticated user.
    /// </summary>
    /// <returns>Logout confirmation.</returns>
    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var command = new LogoutCommand { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Sends a password recovery email to the user.
    /// </summary>
    /// <param name="command">The user's email address.</param>
    /// <returns>Result of the operation.</returns>
    [HttpPost("forgot-password")]
    public async Task<IActionResult> Forgot([FromBody] ForgotPasswordCommand command)
    {
        command.CallerId = command.Email;
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Changes the password for the currently logged-in user.
    /// </summary>
    /// <param name="command">Old and new passwords.</param>
    /// <returns>Update result.</returns>
    [HttpPost("change-password")]
    public async Task<IActionResult> Change([FromBody] ChangePasswordCommand command)
    {
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Confirms the user's email address using a verification token.
    /// </summary>
    /// <param name="command">Verification token and email.</param>
    /// <returns>Confirmation result.</returns>
    [HttpPost("confirm-email")]
    public async Task<IActionResult> ConfirmEmail([FromBody] ConfirmEmailCommand command)
    {
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Renews an expired access token using a refresh token.
    /// </summary>
    /// <param name="command">Current security tokens.</param>
    /// <returns>New access and refresh tokens.</returns>
    [HttpPost("refresh-token")]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenCommand command)
    {
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }
}