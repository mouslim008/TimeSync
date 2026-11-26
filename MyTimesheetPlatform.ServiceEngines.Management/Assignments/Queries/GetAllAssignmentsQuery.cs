using AutoMapper;
using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Assignments.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Assignments.Queries
{
    public class GetAllAssignmentsQuery : BaseRequest<ListResponse<AssignmentResponse>>
    {
        public GetAllAssignmentsQuery() { }
    }

    public class GetAllAssignmentsHandler : IRequestHandler<GetAllAssignmentsQuery, ListResponse<AssignmentResponse>>
    {
        private readonly IAssignmentQueryRepository assignmentQueryRepository;
        private readonly IMapper mapper;

        public GetAllAssignmentsHandler(IAssignmentQueryRepository assignmentQueryRepository, IMapper mapper)
        {
            this.assignmentQueryRepository = assignmentQueryRepository;
            this.mapper = mapper;
        }

        public async Task<ListResponse<AssignmentResponse>> Handle(GetAllAssignmentsQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ListResponse<AssignmentResponse>();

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

                if (response.IsSuccess)
                {
                    var assignments = await assignmentQueryRepository.GetAllAsync(cancellationToken);
                    var activeAssignments = assignments.Where(a => !a.IsDeleted).ToList();
                    response.Items = mapper.Map<List<AssignmentResponse>>(activeAssignments);
                    response.IsSuccess = true;
                    response.IsPopulated = response.Items.Count > 0;
                    response.InformationMessage = InformationMessages.OperationSucceeded;
                }

                return response;

            }, operationName: nameof(Handle));
        }
    }
}
