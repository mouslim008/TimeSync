using AutoMapper;
using MediatR;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Queries
{
    public class GetUserByEmailQuery : BaseRequest<UserResponse>
    {
        public string Email { get; set; } = string.Empty;

        public GetUserByEmailQuery() { }
        public GetUserByEmailQuery(string email) => Email = email;
    }

    public class GetUserByEmailHandler : IRequestHandler<GetUserByEmailQuery, UserResponse>
    {
        private readonly IUserQueryRepository userQueryRepository;
        private readonly IMapper mapper;

        public GetUserByEmailHandler(IUserQueryRepository userQueryRepository, IMapper mapper)
        {
            this.userQueryRepository = userQueryRepository;
            this.mapper = mapper;
        }

        public async Task<UserResponse> Handle(GetUserByEmailQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new UserResponse();

                if (string.IsNullOrWhiteSpace(request.Email))
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.EmailRequired;
                    return response;
                }

                var user = await userQueryRepository.GetByEmailAsync(request.Email, cancellationToken);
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


