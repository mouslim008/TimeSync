using MediatR;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Commands
{
    public class ToggleUserStatusCommand : BaseRequest<ActionResponse>
    {
        public Guid UserId { get; set; }
        public bool IsActive { get; set; }
    }

    public class ToggleUserStatusHandler : IRequestHandler<ToggleUserStatusCommand, ActionResponse>
    {
        private readonly IUserCommandRepository userCommandRepository;
        private readonly IUserQueryRepository userQueryRepository;

        public ToggleUserStatusHandler(IUserCommandRepository userCommandRepository, IUserQueryRepository userQueryRepository)
        {
            this.userCommandRepository = userCommandRepository;
            this.userQueryRepository = userQueryRepository;
        }

        public async Task<ActionResponse> Handle(ToggleUserStatusCommand request, CancellationToken cancellationToken)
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

                user.SetStatus(request.IsActive);

                await userCommandRepository.UpdateAsync(user, cancellationToken);
                await userCommandRepository.SaveAsync(cancellationToken);

                response.IsSuccess = true;
                response.InformationMessage = InformationMessages.OperationSucceeded;
                return response;

            }, operationName: nameof(Handle));
        }
    }
}


