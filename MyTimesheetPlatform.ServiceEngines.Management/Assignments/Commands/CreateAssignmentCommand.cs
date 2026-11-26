using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Assignments.Commands
{
    public class CreateAssignmentCommand : BaseRequest<ActionResponse>
    {
        public Guid UserId { get; set; }
        public Guid ProjectId { get; set; }
    }

    public class CreateAssignmentHandler : IRequestHandler<CreateAssignmentCommand, ActionResponse>
    {
        private readonly IAssignmentCommandRepository assignmentCommandRepository;
        private readonly IAssignmentQueryRepository assignmentQueryRepository;

        public CreateAssignmentHandler(IAssignmentCommandRepository assignmentCommandRepository, IAssignmentQueryRepository assignmentQueryRepository)
        {
            this.assignmentCommandRepository = assignmentCommandRepository;
            this.assignmentQueryRepository = assignmentQueryRepository;
        }

        public async Task<ActionResponse> Handle(CreateAssignmentCommand request, CancellationToken cancellationToken)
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

                if (request.UserId == Guid.Empty || request.ProjectId == Guid.Empty)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RequestRequired;
                    return response;
                }

                if (response.IsSuccess)
                {
                    var assignment = Assignment.Create(Guid.NewGuid(), request.UserId, request.ProjectId);
                    await assignmentCommandRepository.AddAsync(assignment, cancellationToken);
                    await assignmentCommandRepository.SaveAsync(cancellationToken);

                    response.Id = assignment.Id;
                    response.IsSuccess = true;
                    response.IsPopulated = true;
                    response.InformationMessage = InformationMessages.OperationSucceeded;
                }

                return response;

            }, operationName: nameof(Handle));
        }
    }
}
