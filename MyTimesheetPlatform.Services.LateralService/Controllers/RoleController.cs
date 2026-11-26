using Asp.Versioning;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyTimesheetPlatform.ServiceEngines.Management.Roles.Commands;
using MyTimesheetPlatform.ServiceEngines.Management.Roles.Queries;

namespace MyTimesheetPlatform.Services.LateralService.Controllers;

[Authorize]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class RoleController(IMediator mediator) : ControllerBase
{
    /// <summary>
    /// Retrieves a list of all configured user roles in the system.
    /// </summary>
    /// <returns>List of roles.</returns>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var query = new GetAllRolesQuery { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    /// <summary>
    /// Retrieves a specific role by its unique identifier.
    /// </summary>
    /// <param name="id">Unique identifier of the role.</param>
    /// <returns>Role details.</returns>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var query = new GetRoleByIdQuery { Id = id, CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    /// <summary>
    /// Creates a new user role.
    /// </summary>
    /// <param name="command">Details of the role to create.</param>
    /// <returns>Result of the creation operation.</returns>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateRoleCommand command)
    {
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Updates an existing role's name or description.
    /// </summary>
    /// <param name="id">Role identifier.</param>
    /// <param name="command">New role information.</param>
    /// <returns>Update result.</returns>
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateRoleCommand command)
    {
        command.Id = id;
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Permanently deletes a role (if no users are assigned to it).
    /// </summary>
    /// <param name="id">Unique identifier of the role to delete.</param>
    /// <returns>Deletion result.</returns>
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var command = new DeleteRoleCommand { Id = id, CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Retrieves the list of features (permissions) associated with a role.
    /// </summary>
    /// <param name="id">Role identifier.</param>
    /// <returns>List of associated features.</returns>
    [HttpGet("{id:guid}/features")]
    public async Task<IActionResult> GetFeatures(Guid id)
    {
        var query = new GetFeaturesByRoleQuery { RoleId = id, CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    /// <summary>
    /// Assigns a new feature (permission) to a role.
    /// </summary>
    /// <param name="id">Role identifier.</param>
    /// <param name="featureId">Unique identifier of the feature.</param>
    /// <returns>Assignment result.</returns>
    [HttpPost("{id:guid}/features/{featureId:guid}")]
    public async Task<IActionResult> AssignFeature(Guid id, Guid featureId)
    {
        var command = new AssignFeatureToRoleCommand { RoleId = id, FeatureId = featureId, CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Revokes a feature (permission) from a specific role.
    /// </summary>
    /// <param name="id">Role identifier.</param>
    /// <param name="featureId">Feature identifier.</param>
    /// <returns>Revocation result.</returns>
    [HttpDelete("{id:guid}/features/{featureId:guid}")]
    public async Task<IActionResult> RevokeFeature(Guid id, Guid featureId)
    {
        var command = new RevokeFeatureFromRoleCommand { RoleId = id, FeatureId = featureId, CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(command));
    }
}
