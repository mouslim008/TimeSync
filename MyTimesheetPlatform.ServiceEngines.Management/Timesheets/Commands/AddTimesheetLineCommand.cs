using MediatR;
using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Common;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Enumerations;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Commands;

public class AddTimesheetLineCommand : BaseRequest<ActionResponse>
{
    public Guid TimesheetId { get; set; }
    public Guid TaskId { get; set; }
    public DateTime WorkDate { get; set; }
    public TimeSpan? StartTime { get; set; } // Heure de début
    public decimal? Break1Duration { get; set; } // Pause 1 - Durée (in hours)
    public decimal? Break2Duration { get; set; } // Pause 2 - Durée (in hours)
    public TimeSpan? EndTime { get; set; } // Heure de fin
    public decimal WorkedHours { get; set; }
    public string? Description { get; set; }
}

public class AddTimesheetLineHandler : IRequestHandler<AddTimesheetLineCommand, ActionResponse>
{
    private readonly ApplicationContext context;

    public AddTimesheetLineHandler(ApplicationContext context)
    {
        this.context = context;
    }

    public async Task<ActionResponse> Handle(AddTimesheetLineCommand request, CancellationToken cancellationToken)
    {
        return await ExecutionHelper.Proceed(async () =>
        {
            var response = new ActionResponse();

            if (request.IsNull())
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.RequestRequired;
                return response;
            }

            var timesheet = await context.Timesheets
                .Include(t => t.Lines)
                .FirstOrDefaultAsync(t => t.Id == request.TimesheetId, cancellationToken);
            
            if (timesheet == null)
            {
                response.IsSuccess = false;
                response.WarningMessage = "TimesheetNotFound";
                return response;
            }

            if (timesheet.Status != TimesheetStatus.Draft)
            {
                response.IsSuccess = false;
                response.WarningMessage = "InvalidTimesheetStatus";
                return response;
            }

            var line = new TimesheetLine
            {
                TimesheetId = request.TimesheetId,
                TaskId = request.TaskId,
                WorkDate = request.WorkDate,
                StartTime = request.StartTime,
                Break1Duration = request.Break1Duration,
                Break2Duration = request.Break2Duration,
                EndTime = request.EndTime,
                WorkedHours = request.WorkedHours,
                Description = request.Description,
                IsDeleted = false
            };

            await context.TimesheetLines.AddAsync(line, cancellationToken);
            
            // Recalculate total hours (including the new line)
            timesheet.TotalHours = timesheet.Lines
                .Where(l => !l.IsDeleted)
                .Sum(l => l.WorkedHours) + request.WorkedHours;
            
            context.Timesheets.Update(timesheet);
            await context.SaveChangesAsync(cancellationToken);

            response.Id = line.Id;
            response.IsSuccess = true;
            response.IsPopulated = true;
            response.InformationMessage = InformationMessages.OperationSucceeded;
            return response;
        }, operationName: nameof(Handle));
    }
}

