using Asp.Versioning;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyTimesheetPlatform.ServiceEngines.Management.Projects.Commands;
using MyTimesheetPlatform.ServiceEngines.Management.Projects.Queries;

namespace MyTimesheetPlatform.Services.FrontalService.Controllers;

[Authorize]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class ProjectController(IMediator mediator) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateProjectCommand command)
    {
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var query = new GetAllProjectsQuery { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    [HttpPost("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateProjectStatusCommand command)
    {
        command.ProjectId = id;
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var command = new DeleteProjectCommand
        {
            ProjectId = id,
            CallerId = User.Identity?.Name ?? "Anonymous"
        };
        return Ok(await mediator.Send(command));
    }
}
