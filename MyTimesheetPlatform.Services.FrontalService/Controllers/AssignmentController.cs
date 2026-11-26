using Asp.Versioning;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyTimesheetPlatform.ServiceEngines.Management.Assignments.Commands;
using MyTimesheetPlatform.ServiceEngines.Management.Assignments.Queries;

namespace MyTimesheetPlatform.Services.FrontalService.Controllers;

[Authorize]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class AssignmentController(IMediator mediator) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAssignmentCommand command)
    {
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var query = new GetAllAssignmentsQuery { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }
}
