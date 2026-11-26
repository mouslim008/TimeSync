using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Projects.Commands
{
    public class CreateProjectCommand : BaseRequest<ActionResponse>
    {
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public decimal EstimatedHours { get; set; }
        public List<Guid> AssignedEmployeeIds { get; set; } = new List<Guid>();
    }

    public class CreateProjectHandler : IRequestHandler<CreateProjectCommand, ActionResponse>
    {
        private readonly IProjectCommandRepository projectCommandRepository;
        private readonly IProjectQueryRepository projectQueryRepository;
        private readonly IAssignmentCommandRepository assignmentCommandRepository;

        public CreateProjectHandler(IProjectCommandRepository projectCommandRepository, IProjectQueryRepository projectQueryRepository, IAssignmentCommandRepository assignmentCommandRepository)
        {
            this.projectCommandRepository = projectCommandRepository;
            this.projectQueryRepository = projectQueryRepository;
            this.assignmentCommandRepository = assignmentCommandRepository;
        }

        public async Task<ActionResponse> Handle(CreateProjectCommand request, CancellationToken cancellationToken)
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

                if (string.IsNullOrWhiteSpace(request.Name))
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RequestRequired;
                    return response;
                }

                if (request.EstimatedHours <= 0)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RequestRequired;
                    return response;
                }

                if (request.AssignedEmployeeIds.Any(id => id == Guid.Empty))
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RequestRequired;
                    return response;
                }

                if (response.IsSuccess)
                {
                    var project = Project.Create(Guid.NewGuid(), $"PRJ-{Guid.NewGuid().ToString().Substring(0, 8).ToUpper()}", request.Name.Trim(), request.Description, request.EstimatedHours);
                    await projectCommandRepository.AddAsync(project, cancellationToken);

                    foreach (var employeeId in request.AssignedEmployeeIds.Distinct())
                    {
                        var assignment = Assignment.Create(Guid.NewGuid(), employeeId, project.Id);
                        await assignmentCommandRepository.AddAsync(assignment, cancellationToken);
                    }

                    await projectCommandRepository.SaveAsync(cancellationToken);

                    response.Id = project.Id;
                    response.IsSuccess = true;
                    response.IsPopulated = true;
                    response.InformationMessage = InformationMessages.OperationSucceeded;
                }

                return response;

            }, operationName: nameof(Handle));
        }
    }
}
