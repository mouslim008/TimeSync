using MediatR;
using Microsoft.Extensions.Localization;
using Serilog;
using MyTimesheetPlatform.Common.Resources;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Common.Security;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Common.Services;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Commands
{
    public class ResetPasswordCommand : BaseRequest<ActionResponse>
    {
        public Guid UserId { get; set; }
        public string NewPassword { get; set; } = string.Empty;
        public string ConfirmPassword { get; set; } = string.Empty;
    }

    public class ResetPasswordHandler : IRequestHandler<ResetPasswordCommand, ActionResponse>
    {
        private readonly IUserCommandRepository userCommandRepository;
        private readonly IUserQueryRepository userQueryRepository;
        private readonly IEmailService emailService;
        private readonly IStringLocalizer<SharedResource> localizer;

        public ResetPasswordHandler(
            IUserCommandRepository userCommandRepository,
            IUserQueryRepository userQueryRepository,
            IEmailService emailService,
            IStringLocalizer<SharedResource> localizer)
        {
            this.userCommandRepository = userCommandRepository;
            this.userQueryRepository = userQueryRepository;
            this.emailService = emailService;
            this.localizer = localizer;
        }

        public async Task<ActionResponse> Handle(ResetPasswordCommand request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ActionResponse();

                var user = await userQueryRepository.GetByIdAsync(request.UserId, cancellationToken);
                if (user == null)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.UserNotFound;
                    return response;
                }

                if (request.NewPassword != request.ConfirmPassword)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.PasswordsDoNotMatch;
                    return response;
                }

                (bool isValid, string? errorMessage) = PasswordValidator.Validate(request.NewPassword);
                if (!isValid)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = errorMessage;
                    return response;
                }

                user.ChangePassword(BCrypt.Net.BCrypt.HashPassword(request.NewPassword), mustChangePassword: true);

                // Security: Revoke all sessions on password reset
                user.RevokeRefreshToken();

                await userCommandRepository.UpdateAsync(user, cancellationToken);
                await userCommandRepository.SaveAsync(cancellationToken);

                Log.Information("Password for user {UserId} was reset by {CallerId}", request.UserId, request.CallerId);

                // Send Security Notification
                try
                {
                    await emailService.SendAsync(
                        user.Email,
                        localizer["SecurityNotification_PasswordReset_Subject"],
                        string.Format(localizer["SecurityNotification_PasswordReset_Body"], user.FirstName),
                        isHtml: false);
                }
                catch (Exception ex)
                {
                    Log.Warning(ex, "Failed to send password reset notification email to {Email}", user.Email);
                }

                response.IsSuccess = true;
                response.InformationMessage = InformationMessages.OperationSucceeded;
                return response;

            }, operationName: $"{nameof(ResetPasswordHandler)} - {request.CallerId}");
        }
    }
}
