using AutoMapper;
using MediatR;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Queries
{
    public class GetMeQuery : BaseRequest<UserResponse>
    {
        public GetMeQuery() { }
    }

    public class GetMeHandler : IRequestHandler<GetMeQuery, UserResponse>
    {
        private readonly IUserQueryRepository userQueryRepository;
        private readonly IMapper mapper;

        public GetMeHandler(IUserQueryRepository userQueryRepository, IMapper mapper)
        {
            this.userQueryRepository = userQueryRepository;
            this.mapper = mapper;
        }

        public async Task<UserResponse> Handle(GetMeQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new UserResponse();

                if (!Guid.TryParse(request.CallerId, out Guid userId))
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.InvalidCallerId;
                    return response;
                }

                var user = await userQueryRepository.GetByIdAsync(userId, cancellationToken);
                if (user == null)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.UserNotFound;
                    return response;
                }

                mapper.Map(user, response);
                response.IsSuccess = true;
                response.IsPopulated = true;
                response.InformationMessage = InformationMessages.OperationSucceeded;

                return response;

            }, operationName: nameof(Handle));
        }
    }
}


