using Asp.Versioning;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Serilog;
using MyTimesheetPlatform.ServiceEngines.Management.Notifications.Commands;
using MyTimesheetPlatform.ServiceEngines.Management.Notifications.Queries;

namespace MyTimesheetPlatform.Services.LateralService.Controllers;

[Authorize]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class NotificationController(IMediator mediator) : ControllerBase
{
    /// <summary>
    /// Retrieves notifications for the currently authenticated user.
    /// </summary>
    /// <returns>List of notifications.</returns>
    [HttpGet("me")]
    public async Task<IActionResult> GetMyNotifications()
    {
        Log.Information("GetMyNotifications called, User.Identity.Name: {Name}", User.Identity?.Name);
        if (!Guid.TryParse(User.Identity?.Name ?? "", out Guid userId))
        {
            Log.Warning("GetMyNotifications: Could not parse UserId from User.Identity.Name");
            return Unauthorized();
        }
        Log.Information("GetMyNotifications: Using UserId: {UserId}", userId);
        var query = new GetNotificationsByUserIdQuery { UserId = userId, CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    /// <summary>
    /// Creates a notification for a specific user.
    /// </summary>
    /// <param name="command">Notification details.</param>
    /// <returns>Creation result.</returns>
    [HttpPost("create")]
    public async Task<IActionResult> Create([FromBody] CreateNotificationCommand command)
    {
        Log.Information("Create notification called with UserId: {UserId}", command.UserId);
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Broadcasts a notification to all users.
    /// </summary>
    /// <param name="command">Notification details.</param>
    /// <returns>Broadcast result.</returns>
    [HttpPost("broadcast")]
    public async Task<IActionResult> Broadcast([FromBody] BroadcastNotificationCommand command)
    {
        Log.Information("Broadcast notification called");
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Marks a specific notification as read.
    /// </summary>
    /// <param name="id">Notification identifier.</param>
    /// <returns>Update result.</returns>
    [HttpPost("mark-as-read/{id:guid}")]
    public async Task<IActionResult> MarkAsRead(Guid id)
    {
        Log.Information("MarkAsRead called for NotificationId: {id}", id);
        var command = new MarkNotificationAsReadCommand { NotificationId = id, CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(command));
    }
}
