using Asp.Versioning;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Commands;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Queries;
using System.Security.Claims;

namespace MyTimesheetPlatform.Services.LateralService.Controllers;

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
    /// <returns>Current user profile details.</returns>
    [HttpGet("me")]
    public async Task<IActionResult> GetMe()
    {
        var query = new GetMeQuery { CallerId = CurrentUserId };
        return Ok(await mediator.Send(query));
    }

    /// <summary>
    /// Lists all users registered in the system.
    /// </summary>
    /// <returns>A collection of user profiles.</returns>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var query = new GetAllUsersQuery { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    /// <summary>
  
    /// </summary>
    /// <param name="command">User profile details.</param>
    /// <returns>Creation result.</returns>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserCommand command)
    {
        if (command == null) return BadRequest(new { message = "Invalid user data provided." });
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// </summary>
    /// <param name="id">User unique identifier.</param>
    /// <param name="command">Updated user properties.</param>
    /// <returns>Update result.</returns>
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateUserCommand command)
    {
        command.Id = id;
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// </summary>
    /// <param name="id">Identifier of the user to remove.</param>
    /// <returns>Deletion result.</returns>
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var command = new DeleteUserCommand(id) { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// </summary>
    /// <param name="id">User identifier.</param>
    /// <returns>User profile results.</returns>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var query = new GetUserByIdQuery(id) { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    /// <summary>
    /// </summary>
    /// <param name="email">User's registered email.</param>
    /// <returns>Matching user profile.</returns>
    [HttpGet("email/{email}")]
    public async Task<IActionResult> GetByEmail(string email)
    {
        var query = new GetUserByEmailQuery(email) { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    /// <summary>
    /// </summary>
    /// <param name="query">Search term for name or email.</param>
    /// <returns>List of matching users.</returns>
    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string query)
    {
        var request = new GetUsersByCriteriaQuery(query) { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(request));
    }

    /// <summary>
    /// </summary>
    /// <param name="roleId">The role's unique identifier.</param>
    /// <returns>Collection of users in that role.</returns>
    [HttpGet("role/{roleId:guid}")]
    public async Task<IActionResult> GetByRole(Guid roleId)
    {
        var query = new GetUsersByRoleQuery { RoleId = roleId, CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    /// <summary>
    /// </summary>
    /// <param name="id">User identifier.</param>
    /// <param name="isActive">Boolean flag for active status.</param>
    /// <returns>Result of status update.</returns>
    [HttpPatch("{id:guid}/status")]
    public async Task<IActionResult> ToggleStatus(Guid id, [FromBody] bool isActive)
    {
        var command = new ToggleUserStatusCommand { UserId = id, IsActive = isActive, CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// </summary>
    /// <param name="id">User identifier.</param>
    /// <param name="newPassword">The new password to set.</param>
    /// <returns>Password reset result.</returns>
    [HttpPost("{id:guid}/reset-password")]
    public async Task<IActionResult> ResetPassword(Guid id, [FromBody] ResetPasswordCommand command)
    {
        command.UserId = id;
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// </summary>
    /// <param name="id">User identifier.</param>
    /// <param name="roleId">Role identifier.</param>
    /// <returns>Assignment result.</returns>
    [HttpPost("{id:guid}/roles/{roleId:guid}")]
    public async Task<IActionResult> AssignRole(Guid id, Guid roleId)
    {
        var command = new AssignRoleToUserCommand { UserId = id, RoleId = roleId, CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// </summary>
    /// <param name="id">User identifier.</param>
    /// <param name="roleId">Role identifier to remove.</param>
    /// <returns>Revocation result.</returns>
    [HttpDelete("{id:guid}/roles/{roleId:guid}")]
    public async Task<IActionResult> RevokeRole(Guid id, Guid roleId)
    {
        var command = new RevokeRoleFromUserCommand { UserId = id, RoleId = roleId, CallerId = User.Identity?.Name ?? "Anonymous" };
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
