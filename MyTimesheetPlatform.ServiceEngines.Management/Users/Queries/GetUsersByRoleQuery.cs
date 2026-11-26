using AutoMapper;
using MediatR;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Queries
{
    public class GetUsersByRoleQuery : BaseRequest<ListResponse<UserResponse>>
    {
        public Guid RoleId { get; set; }
    }

    public class GetUsersByRoleHandler : IRequestHandler<GetUsersByRoleQuery, ListResponse<UserResponse>>
    {
        private readonly IUserQueryRepository userQueryRepository;
        private readonly IMapper mapper;

        public GetUsersByRoleHandler(IUserQueryRepository userQueryRepository, IMapper mapper)
        {
            this.userQueryRepository = userQueryRepository;
            this.mapper = mapper;
        }

        public async Task<ListResponse<UserResponse>> Handle(GetUsersByRoleQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ListResponse<UserResponse>();

                var users = await userQueryRepository.GetByRoleIdAsync(request.RoleId, cancellationToken);

                response.Items = mapper.Map<List<UserResponse>>(users);
                response.IsSuccess = true;
                response.InformationMessage = InformationMessages.OperationSucceeded;

                return response;

            }, operationName: nameof(Handle));
        }
    }
}


