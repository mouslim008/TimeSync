using MediatR;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Identity.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Identity.Commands
{
    public class LogoutCommand : BaseRequest<StatusResponse>
    {
        #region Properties
        #endregion Properties
    }

    public class LogoutHandler : IRequestHandler<LogoutCommand, StatusResponse>
    {
        #region Fields

        private readonly IHttpContextAccessor httpContextAccessor;
        private readonly IUserQueryRepository userQueryRepository;
        private readonly IUserCommandRepository userCommandRepository;

        #endregion Fields

        #region Constructors

        public LogoutHandler(
            IHttpContextAccessor httpContextAccessor,
            IUserQueryRepository userQueryRepository,
            IUserCommandRepository userCommandRepository)
        {
            this.httpContextAccessor = httpContextAccessor;
            this.userQueryRepository = userQueryRepository;
            this.userCommandRepository = userCommandRepository;
        }

        #endregion Constructors

        #region Methods

        public async Task<StatusResponse> Handle(LogoutCommand request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                #region Declarations

                StatusResponse response = new StatusResponse();

                #endregion Declarations

                #region Validations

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

                var userIdString = httpContextAccessor.HttpContext?.User?.FindFirstValue(ClaimTypes.NameIdentifier);

                if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out var userId))
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.UserNotFound;
                    return response;
                }

                #endregion Validations

                #region Operations

                if (response.IsSuccess)
                {
                    var user = await userQueryRepository.GetByIdAsync(userId, cancellationToken);
                    if (user != null)
                    {
                        user.RevokeRefreshToken();
                        await userCommandRepository.UpdateAsync(user, cancellationToken);
                        await userCommandRepository.SaveAsync(cancellationToken);
                    }

                    response.IsSuccess = true;
                    response.InformationMessage = InformationMessages.OperationSucceeded;
                }

                return response;

                #endregion Operations
            }, operationName: nameof(Handle));
        }

        #endregion Methods
    }
}
