using MediatR;
using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Commands;

public class DeleteTimesheetCommand : BaseRequest<ActionResponse>
{
    public Guid TimesheetId { get; set; }
}

public class DeleteTimesheetHandler : IRequestHandler<DeleteTimesheetCommand, ActionResponse>
{
    private readonly ApplicationContext context;

    public DeleteTimesheetHandler(ApplicationContext context)
    {
        this.context = context;
    }

    public async Task<ActionResponse> Handle(DeleteTimesheetCommand request, CancellationToken cancellationToken)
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

            if (timesheet.Lines != null && timesheet.Lines.Any())
            {
                context.TimesheetLines.RemoveRange(timesheet.Lines);
            }
            context.Timesheets.Remove(timesheet);
            await context.SaveChangesAsync(cancellationToken);

            response.Id = timesheet.Id;
            response.IsSuccess = true;
            response.IsPopulated = true;
            response.InformationMessage = InformationMessages.OperationSucceeded;
            return response;
        }, operationName: nameof(Handle));
    }
}
