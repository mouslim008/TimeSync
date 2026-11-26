using MediatR;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Commands
{
    public class RevokeRoleFromUserCommand : BaseRequest<ActionResponse>
    {
        public Guid UserId { get; set; }
        public Guid RoleId { get; set; }
    }

    public class RevokeRoleFromUserHandler : IRequestHandler<RevokeRoleFromUserCommand, ActionResponse>
    {
        private readonly IUserCommandRepository userCommandRepository;
        private readonly IUserQueryRepository userQueryRepository;

        public RevokeRoleFromUserHandler(
            IUserCommandRepository userCommandRepository,
            IUserQueryRepository userQueryRepository)
        {
            this.userCommandRepository = userCommandRepository;
            this.userQueryRepository = userQueryRepository;
        }

        public async Task<ActionResponse> Handle(RevokeRoleFromUserCommand request, CancellationToken cancellationToken)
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

                user.RemoveRole(request.RoleId);

                await userCommandRepository.UpdateAsync(user, cancellationToken);
                await userCommandRepository.SaveAsync(cancellationToken);

                response.IsSuccess = true;
                response.InformationMessage = InformationMessages.OperationSucceeded;
                return response;

            }, operationName: nameof(Handle));
        }
    }
}


