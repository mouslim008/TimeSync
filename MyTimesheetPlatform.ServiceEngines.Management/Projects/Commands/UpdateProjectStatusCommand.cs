using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Projects.Commands;

public class UpdateProjectStatusCommand : BaseRequest<ActionResponse>
{
    public Guid ProjectId { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool IsArchived { get; set; }
}

public class UpdateProjectStatusHandler : IRequestHandler<UpdateProjectStatusCommand, ActionResponse>
{
    private static readonly HashSet<string> AllowedStatuses = new(StringComparer.OrdinalIgnoreCase)
    {
        "Active",
        "Done",
        "Completed",
        "Archived"
    };

    private readonly IProjectCommandRepository projectCommandRepository;
    private readonly IProjectQueryRepository projectQueryRepository;

    public UpdateProjectStatusHandler(
        IProjectCommandRepository projectCommandRepository,
        IProjectQueryRepository projectQueryRepository)
    {
        this.projectCommandRepository = projectCommandRepository;
        this.projectQueryRepository = projectQueryRepository;
    }

    public async Task<ActionResponse> Handle(UpdateProjectStatusCommand request, CancellationToken cancellationToken)
    {
        return await ExecutionHelper.Proceed(async () =>
        {
            var response = new ActionResponse();

            if (request.IsNull() || request.ProjectId == Guid.Empty || request.Status.IsNullOrWhiteSpace())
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

            var project = await projectQueryRepository.GetByIdAsync(request.ProjectId, cancellationToken);
            if (project == null || project.IsDeleted)
            {
                response.IsSuccess = false;
                response.WarningMessage = "ProjectNotFound";
                return response;
            }

            project.Status = AllowedStatuses.First(s => s.Equals(request.Status, StringComparison.OrdinalIgnoreCase));
            project.IsArchived = request.IsArchived;
            
            await projectCommandRepository.UpdateAsync(project, cancellationToken);
            await projectCommandRepository.SaveAsync(cancellationToken);

            response.Id = project.Id;
            response.IsSuccess = true;
            response.IsPopulated = true;
            response.InformationMessage = InformationMessages.OperationSucceeded;
            return response;
        }, operationName: nameof(Handle));
    }
}
