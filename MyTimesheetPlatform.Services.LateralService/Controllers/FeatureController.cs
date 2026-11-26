using Asp.Versioning;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyTimesheetPlatform.ServiceEngines.Management.Features.Commands;
using MyTimesheetPlatform.ServiceEngines.Management.Features.Queries;

namespace MyTimesheetPlatform.Services.LateralService.Controllers;

[Authorize]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class FeatureController(IMediator mediator) : ControllerBase
{
    /// <summary>
    /// Retrieves a list of all features (permissions) in the system.
    /// </summary>
    /// <returns>List of features.</returns>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var query = new GetAllFeaturesQuery { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    /// <summary>
    /// Retrieves a specific feature profile by its unique identifier.
    /// </summary>
    /// <param name="id">Feature identifier.</param>
    /// <returns>Feature details.</returns>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var query = new GetFeatureByIdQuery { Id = id, CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    /// <summary>
    /// Defines a new system feature (permission).
    /// </summary>
    /// <param name="command">Feature details (Name, Code, etc.).</param>
    /// <returns>Creation result.</returns>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateFeatureCommand command)
    {
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Updates an existing system feature.
    /// </summary>
    /// <param name="id">Feature identifier.</param>
    /// <param name="command">New feature data.</param>
    /// <returns>Update result.</returns>
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateFeatureCommand command)
    {
        command.Id = id;
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    /// <summary>
    /// Permanently deletes a feature from the system catalog.
    /// </summary>
    /// <param name="id">Unique identifier of the feature to delete.</param>
    /// <returns>Deletion result.</returns>
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var command = new DeleteFeatureCommand { Id = id, CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(command));
    }
}
