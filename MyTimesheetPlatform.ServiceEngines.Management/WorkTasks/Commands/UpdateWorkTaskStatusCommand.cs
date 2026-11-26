using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.WorkTasks.Commands;

public class UpdateWorkTaskStatusCommand : BaseRequest<ActionResponse>
{
    public Guid TaskId { get; set; }
    public string Status { get; set; } = string.Empty;
}

public class UpdateWorkTaskStatusHandler : IRequestHandler<UpdateWorkTaskStatusCommand, ActionResponse>
{
    private static readonly HashSet<string> AllowedStatuses = new(StringComparer.OrdinalIgnoreCase)
    {
        "Active",
        "Completed",
        "Archived"
    };

    private readonly IWorkTaskCommandRepository workTaskCommandRepository;
    private readonly IWorkTaskQueryRepository workTaskQueryRepository;

    public UpdateWorkTaskStatusHandler(
        IWorkTaskCommandRepository workTaskCommandRepository,
        IWorkTaskQueryRepository workTaskQueryRepository)
    {
        this.workTaskCommandRepository = workTaskCommandRepository;
        this.workTaskQueryRepository = workTaskQueryRepository;
    }

    public async Task<ActionResponse> Handle(UpdateWorkTaskStatusCommand request, CancellationToken cancellationToken)
    {
        return await ExecutionHelper.Proceed(async () =>
        {
            var response = new ActionResponse();

            if (request.IsNull() || request.TaskId == Guid.Empty || request.Status.IsNullOrWhiteSpace())
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.RequestRequired;
                return response;
            }

            if (!AllowedStatuses.Contains(request.Status))
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.RequestRequired;
                return response;
            }

            var task = await workTaskQueryRepository.GetByIdAsync(request.TaskId, cancellationToken);
            if (task == null || task.IsDeleted)
            {
                response.IsSuccess = false;
                response.WarningMessage = "TaskNotFound";
                return response;
            }

            task.Status = AllowedStatuses.First(s => s.Equals(request.Status, StringComparison.OrdinalIgnoreCase));
            await workTaskCommandRepository.UpdateAsync(task, cancellationToken);
            await workTaskCommandRepository.SaveAsync(cancellationToken);

            response.Id = task.Id;
            response.IsSuccess = true;
            response.IsPopulated = true;
            response.InformationMessage = InformationMessages.OperationSucceeded;
            return response;
        }, operationName: nameof(Handle));
    }
}
