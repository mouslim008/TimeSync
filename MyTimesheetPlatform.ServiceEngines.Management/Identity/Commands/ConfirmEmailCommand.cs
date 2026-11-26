using MediatR;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Identity.Commands
{
    public class ConfirmEmailCommand : BaseRequest<ActionResponse>
    {
        public string Email { get; set; } = string.Empty;
        public string Token { get; set; } = string.Empty;
    }

    public class ConfirmEmailHandler : IRequestHandler<ConfirmEmailCommand, ActionResponse>
    {
        private readonly IUserCommandRepository userCommandRepository;
        private readonly IUserQueryRepository userQueryRepository;

        public ConfirmEmailHandler(IUserCommandRepository userCommandRepository, IUserQueryRepository userQueryRepository)
        {
            this.userCommandRepository = userCommandRepository;
            this.userQueryRepository = userQueryRepository;
        }

        public async Task<ActionResponse> Handle(ConfirmEmailCommand request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ActionResponse();

                if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Token))
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.EmailAndTokenRequired;
                    return response;
                }

                var user = await userQueryRepository.GetByEmailAsync(request.Email, cancellationToken);
                if (user == null || user.EmailConfirmationToken != request.Token)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.InvalidEmailOrToken;
                    return response;
                }

                user.ConfirmEmail();

                await userCommandRepository.UpdateAsync(user, cancellationToken);
                await userCommandRepository.SaveAsync(cancellationToken);

                response.IsSuccess = true;
                response.InformationMessage = InformationMessages.EmailConfirmedSuccessfully;
                return response;

            }, operationName: nameof(Handle));
        }
    }
}


