using Asp.Versioning;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Commands;
using MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Queries;

namespace MyTimesheetPlatform.Services.FrontalService.Controllers;

[Authorize]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class TimesheetController(IMediator mediator) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTimesheetCommand command)
    {
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    [HttpPost("{id:guid}/lines")]
    public async Task<IActionResult> AddLine(Guid id, [FromBody] AddTimesheetLineCommand command)
    {
        command.TimesheetId = id;
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    [HttpPost("{id:guid}/submit")]
    public async Task<IActionResult> Submit(Guid id)
    {
        var command = new SubmitTimesheetCommand
        {
            TimesheetId = id,
            CallerId = User.Identity?.Name ?? "Anonymous"
        };

        return Ok(await mediator.Send(command));
    }

    [HttpPost("{id:guid}/manager-approve")]
    public async Task<IActionResult> ManagerApprove(Guid id, [FromBody] ManagerApproveTimesheetCommand command)
    {
        command.TimesheetId = id;
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    [HttpPost("{id:guid}/manager-reject")]
    public async Task<IActionResult> ManagerReject(Guid id, [FromBody] ManagerRejectTimesheetCommand command)
    {
        command.TimesheetId = id;
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    [HttpPost("{id:guid}/director-approve")]
    public async Task<IActionResult> DirectorApprove(Guid id, [FromBody] DirectorApproveTimesheetCommand command)
    {
        command.TimesheetId = id;
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    [HttpPost("{id:guid}/director-reject")]
    public async Task<IActionResult> DirectorReject(Guid id, [FromBody] DirectorRejectTimesheetCommand command)
    {
        command.TimesheetId = id;
        command.CallerId = User.Identity?.Name ?? "Anonymous";
        return Ok(await mediator.Send(command));
    }

    [HttpGet("pending")]
    public async Task<IActionResult> GetPending()
    {
        var query = new GetPendingTimesheetsQuery { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    [HttpGet("validated")]
    public async Task<IActionResult> GetValidated()
    {
        var query = new GetValidatedTimesheetsQuery { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    [HttpGet("all")]
    public async Task<IActionResult> GetAll()
    {
        var query = new GetAllTimesheetsQuery { CallerId = User.Identity?.Name ?? "Anonymous" };
        return Ok(await mediator.Send(query));
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var query = new GetTimesheetDetailQuery
        {
            TimesheetId = id,
            CallerId = User.Identity?.Name ?? "Anonymous"
        };

        return Ok(await mediator.Send(query));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var command = new DeleteTimesheetCommand
        {
            TimesheetId = id,
            CallerId = User.Identity?.Name ?? "Anonymous"
        };

        return Ok(await mediator.Send(command));
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMy([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
    {
        var query = new GetMyTimesheetsQuery
        {
            StartDate = startDate,
            EndDate = endDate,
            CallerId = User.Identity?.Name ?? "Anonymous"
        };

        return Ok(await mediator.Send(query));
    }

    [HttpGet("report")]
    public async Task<IActionResult> GetReport([FromQuery] DateTime startDate, [FromQuery] DateTime endDate)
    {
        var query = new GetTimesheetReportQuery
        {
            StartDate = startDate,
            EndDate = endDate,
            CallerId = User.Identity?.Name ?? "Anonymous"
        };

        return Ok(await mediator.Send(query));
    }
}
