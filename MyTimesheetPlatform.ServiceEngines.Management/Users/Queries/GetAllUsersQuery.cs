using AutoMapper;
using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Queries
{
    public class GetAllUsersQuery : BaseRequest<ListResponse<UserResponse>>
    {
        public GetAllUsersQuery() { }
    }

    public class GetAllUsersHandler : IRequestHandler<GetAllUsersQuery, ListResponse<UserResponse>>
    {
        private readonly IUserQueryRepository userQueryRepository;
        private readonly IMapper mapper;

        public GetAllUsersHandler(IUserQueryRepository userQueryRepository, IMapper mapper)
        {
            this.userQueryRepository = userQueryRepository;
            this.mapper = mapper;
        }

        public async Task<ListResponse<UserResponse>> Handle(GetAllUsersQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ListResponse<UserResponse>();

                if (request.CallerId.IsNullOrWhiteSpace())
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.CallerIdRequired;
                    return response;
                }

                var users = await userQueryRepository.GetAllAsync(cancellationToken);
                response.Items = mapper.Map<List<UserResponse>>(users.ToList());
                response.IsSuccess = true;
                response.IsPopulated = response.Items.Count > 0;
                response.InformationMessage = InformationMessages.OperationSucceeded;

                return response;

            }, operationName: nameof(Handle));
        }
    }
}


