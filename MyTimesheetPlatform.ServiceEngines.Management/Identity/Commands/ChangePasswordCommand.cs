using MediatR;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Common.Security;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Identity.Commands
{
    public class ChangePasswordCommand : BaseRequest<ActionResponse>
    {
        public string CurrentPassword { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
    }

    public class ChangePasswordHandler : IRequestHandler<ChangePasswordCommand, ActionResponse>
    {
        private readonly IUserCommandRepository userCommandRepository;
        private readonly IUserQueryRepository userQueryRepository;

        public ChangePasswordHandler(IUserCommandRepository userCommandRepository, IUserQueryRepository userQueryRepository)
        {
            this.userCommandRepository = userCommandRepository;
            this.userQueryRepository = userQueryRepository;
        }

        public async Task<ActionResponse> Handle(ChangePasswordCommand request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ActionResponse();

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

                if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash))
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.IncorrectCurrentPassword;
                    return response;
                }

                (bool isValid, string? errorMessage) = PasswordValidator.Validate(request.NewPassword);
                if (!isValid)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = errorMessage;
                    return response;
                }

                user.ChangePassword(BCrypt.Net.BCrypt.HashPassword(request.NewPassword));

                await userCommandRepository.UpdateAsync(user, cancellationToken);
                await userCommandRepository.SaveAsync(cancellationToken);

                response.IsSuccess = true;
                response.InformationMessage = InformationMessages.OperationSucceeded;
                return response;

            }, operationName: nameof(Handle));
        }
    }
}

