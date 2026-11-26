using Asp.Versioning;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Commands;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Queries;
using System.Security.Claims;

namespace MyTimesheetPlatform.Services.FrontalService.Controllers;

[Authorize]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class UserController(IMediator mediator) : ControllerBase
{
    private string CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.Identity?.Name
        ?? "Anonymous";

    /// <summary>
    /// Retrieves the profile information for the currently authenticated user.
    /// </summary>
    /// <returns>User profile details.</returns>
    [HttpGet("me")]
    public async Task<IActionResult> GetMe()
    {
        var query = new GetMeQuery { CallerId = CurrentUserId };
        return Ok(await mediator.Send(query));
    }

    /// <summary>
    /// Creates a new user profile.
    /// </summary>
    /// <param name="command">User creation data.</param>
    /// <returns>Result of the creation operation.</returns>
    [AllowAnonymous]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserCommand command)
    {
        var anyUserResponse = await mediator.Send(new GetAnyUserQuery());
        if (anyUserResponse && (User.Identity == null || !User.Identity.IsAuthenticated))
        {
            return Unauthorized();
        }

        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Updates an existing user's information.
    /// </summary>
    /// <param name="id">Unique identifier of the user.</param>
    /// <param name="command">New user data.</param>
    /// <returns>Update result.</returns>
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateUserCommand command)
    {
        command.Id = id;
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Permanently removes a user from the platform.
    /// </summary>
    /// <param name="id">Unique identifier of the user to delete.</param>
    /// <returns>Deletion result.</returns>
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var command = new DeleteUserCommand(id) { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Retrieves all users.
    /// </summary>
    /// <returns>List of all users.</returns>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var query = new GetAllUsersQuery { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    /// <summary>
    /// Retrieves a user by their unique identifier.
    /// </summary>
    /// <param name="id">Unique identifier.</param>
    /// <returns>User details.</returns>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var query = new GetUserByIdQuery(id) { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    /// <summary>
    /// Searches for users based on specified criteria.
    /// </summary>
    /// <param name="query">Search string (name, email, etc.).</param>
    /// <returns>List of matching users.</returns>
    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string query)
    {
        var request = new GetUsersByCriteriaQuery(query) { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(request));
    }

    /// <summary>
    /// Forces a password reset for a specific user.
    /// </summary>
    /// <param name="id">Unique identifier of the user.</param>
    /// <param name="command">New password and confirmation.</param>
    /// <returns>Result of the reset operation.</returns>
    [HttpPost("{id:guid}/reset-password")]
    public async Task<IActionResult> ResetPassword(Guid id, [FromBody] ResetPasswordCommand command)
    {
        command.UserId = id;
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Updates the profile image for the currently authenticated user.
    /// </summary>
    /// <param name="command">Profile image data.</param>
    /// <returns>Update result.</returns>
    [HttpPut("me/profile-image")]
    public async Task<IActionResult> UpdateProfileImage([FromBody] UpdateUserProfileImageCommand command)
    {
        if (!Guid.TryParse(CurrentUserId, out Guid userId))
        {
            return Unauthorized();
        }

        command.UserId = userId;
        command.CallerId = CurrentUserId;
        return Ok(await mediator.Send(command));
    }
}
