using AutoMapper;
using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Projects.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Projects.Queries
{
    public class GetAllProjectsQuery : BaseRequest<ListResponse<ProjectResponse>>
    {
        public GetAllProjectsQuery() { }
    }

    public class GetAllProjectsHandler : IRequestHandler<GetAllProjectsQuery, ListResponse<ProjectResponse>>
    {
        private readonly IProjectQueryRepository projectQueryRepository;
        private readonly IMapper mapper;

        public GetAllProjectsHandler(IProjectQueryRepository projectQueryRepository, IMapper mapper)
        {
            this.projectQueryRepository = projectQueryRepository;
            this.mapper = mapper;
        }

        public async Task<ListResponse<ProjectResponse>> Handle(GetAllProjectsQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ListResponse<ProjectResponse>();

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
                    var projects = await projectQueryRepository.GetAllAsync(cancellationToken);
                    var activeProjects = projects.Where(p => !p.IsDeleted).ToList();
                    response.Items = mapper.Map<List<ProjectResponse>>(activeProjects);
                    response.IsSuccess = true;
                    response.IsPopulated = response.Items.Count > 0;
                    response.InformationMessage = InformationMessages.OperationSucceeded;
                }

                return response;

            }, operationName: nameof(Handle));
        }
    }
}
