using AutoMapper;
using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.WorkTasks.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.WorkTasks.Queries
{
    public class GetAllWorkTasksQuery : BaseRequest<ListResponse<WorkTaskResponse>>
    {
        public GetAllWorkTasksQuery() { }
    }

    public class GetAllWorkTasksHandler : IRequestHandler<GetAllWorkTasksQuery, ListResponse<WorkTaskResponse>>
    {
        private readonly IWorkTaskQueryRepository workTaskQueryRepository;
        private readonly IMapper mapper;

        public GetAllWorkTasksHandler(IWorkTaskQueryRepository workTaskQueryRepository, IMapper mapper)
        {
            this.workTaskQueryRepository = workTaskQueryRepository;
            this.mapper = mapper;
        }

        public async Task<ListResponse<WorkTaskResponse>> Handle(GetAllWorkTasksQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ListResponse<WorkTaskResponse>();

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
                    var tasks = await workTaskQueryRepository.GetAllAsync(cancellationToken);
                    var activeTasks = tasks.Where(t => !t.IsDeleted).ToList();
                    response.Items = mapper.Map<List<WorkTaskResponse>>(activeTasks);
                    response.IsSuccess = true;
                    response.IsPopulated = response.Items.Count > 0;
                    response.InformationMessage = InformationMessages.OperationSucceeded;
                }

                return response;

            }, operationName: nameof(Handle));
        }
    }
}
