using MediatR;
using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.WorkTasks.Commands;

public class DeleteWorkTaskCommand : BaseRequest<ActionResponse>
{
    public Guid TaskId { get; set; }
}

public class DeleteWorkTaskHandler : IRequestHandler<DeleteWorkTaskCommand, ActionResponse>
{
    private readonly ApplicationContext context;

    public DeleteWorkTaskHandler(ApplicationContext context)
    {
        this.context = context;
    }

    public async Task<ActionResponse> Handle(DeleteWorkTaskCommand request, CancellationToken cancellationToken)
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

            var task = await context.Tasks
                .FirstOrDefaultAsync(t => t.Id == request.TaskId, cancellationToken);
            
            if (task == null)
            {
                response.IsSuccess = false;
                response.WarningMessage = "TaskNotFound";
                return response;
            }

            var timesheetLines = await context.TimesheetLines.Where(l => l.TaskId == task.Id).ToListAsync(cancellationToken);
            if (timesheetLines.Any()) context.TimesheetLines.RemoveRange(timesheetLines);

            context.Tasks.Remove(task);
            await context.SaveChangesAsync(cancellationToken);

            response.Id = task.Id;
            response.IsSuccess = true;
            response.IsPopulated = true;
            response.InformationMessage = InformationMessages.OperationSucceeded;
            return response;
        }, operationName: nameof(Handle));
    }
}
