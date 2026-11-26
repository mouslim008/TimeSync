using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.WorkTasks.Commands
{
    public class CreateWorkTaskCommand : BaseRequest<ActionResponse>
    {
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public Guid ProjectId { get; set; }
    }

    public class CreateWorkTaskHandler : IRequestHandler<CreateWorkTaskCommand, ActionResponse>
    {
        private readonly IWorkTaskCommandRepository workTaskCommandRepository;
        private readonly IWorkTaskQueryRepository workTaskQueryRepository;

        public CreateWorkTaskHandler(IWorkTaskCommandRepository workTaskCommandRepository, IWorkTaskQueryRepository workTaskQueryRepository)
        {
            this.workTaskCommandRepository = workTaskCommandRepository;
            this.workTaskQueryRepository = workTaskQueryRepository;
        }

        public async Task<ActionResponse> Handle(CreateWorkTaskCommand request, CancellationToken cancellationToken)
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

                if (request.CallerId.IsNullOrWhiteSpace())
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.CallerIdRequired;
                    return response;
                }

                if (string.IsNullOrWhiteSpace(request.Name) || request.ProjectId == Guid.Empty)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RequestRequired;
                    return response;
                }

                if (response.IsSuccess)
                {
                    var task = WorkTask.Create(Guid.NewGuid(), request.Name, request.Description, request.ProjectId);
                    await workTaskCommandRepository.AddAsync(task, cancellationToken);
                    await workTaskCommandRepository.SaveAsync(cancellationToken);

                    response.Id = task.Id;
                    response.IsSuccess = true;
                    response.IsPopulated = true;
                    response.InformationMessage = InformationMessages.OperationSucceeded;
                }

                return response;

            }, operationName: nameof(Handle));
        }
    }
}
