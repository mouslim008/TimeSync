using Asp.Versioning;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyTimesheetPlatform.ServiceEngines.Management.Notifications.Commands;
using MyTimesheetPlatform.ServiceEngines.Management.Notifications.Queries;
using System.Security.Claims;

namespace MyTimesheetPlatform.Services.FrontalService.Controllers;

[Authorize]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class NotificationController(IMediator mediator) : ControllerBase
{
    private string CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.Identity?.Name
        ?? "Anonymous";

    [HttpPost("create")]
    public async Task<IActionResult> Create([FromBody] CreateNotificationCommand command)
    {
        command.CallerId = CurrentUserId;
        return Ok(await mediator.Send(command));
    }

    [HttpPost("broadcast")]
    public async Task<IActionResult> Broadcast([FromBody] BroadcastNotificationCommand command)
    {
        command.CallerId = CurrentUserId;
        return Ok(await mediator.Send(command));
    }

    [HttpPost("mark-as-read/{id:guid}")]
    public async Task<IActionResult> MarkAsRead(Guid id)
    {
        var command = new MarkNotificationAsReadCommand
        {
            NotificationId = id,
            CallerId = CurrentUserId
        };
        return Ok(await mediator.Send(command));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var command = new DeleteNotificationCommand
        {
            NotificationId = id,
            CallerId = CurrentUserId
        };
        return Ok(await mediator.Send(command));
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMyNotifications()
    {
        if (Guid.TryParse(CurrentUserId, out var userId))
        {
            var query = new GetNotificationsByUserIdQuery
            {
                UserId = userId,
                CallerId = CurrentUserId
            };
            return Ok(await mediator.Send(query));
        }

        return Unauthorized();
    }

    [HttpGet("user/{userId:guid}")]
    public async Task<IActionResult> GetUserNotifications(Guid userId)
    {
        var query = new GetNotificationsByUserIdQuery
        {
            UserId = userId,
            CallerId = CurrentUserId
        };
        return Ok(await mediator.Send(query));
    }
}
