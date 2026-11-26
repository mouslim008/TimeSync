using MediatR;
using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Enumerations;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Commands;

public class SubmitTimesheetCommand : BaseRequest<ActionResponse>
{
    public Guid TimesheetId { get; set; }
}

public class SubmitTimesheetHandler : IRequestHandler<SubmitTimesheetCommand, ActionResponse>
{
    private readonly ApplicationContext context;

    public SubmitTimesheetHandler(ApplicationContext context)
    {
        this.context = context;
    }

    public async Task<ActionResponse> Handle(SubmitTimesheetCommand request, CancellationToken cancellationToken)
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

            // Recalculate total hours from timesheet lines
            timesheet.TotalHours = timesheet.Lines
                .Where(l => !l.IsDeleted)
                .Sum(l => l.WorkedHours);

            timesheet.Status = TimesheetStatus.Submitted;
            context.Timesheets.Update(timesheet);
            await context.SaveChangesAsync(cancellationToken);

            response.Id = timesheet.Id;
            response.IsSuccess = true;
            response.IsPopulated = true;
            response.InformationMessage = InformationMessages.OperationSucceeded;
            return response;
        }, operationName: nameof(Handle));
    }
}

