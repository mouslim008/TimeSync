using MediatR;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Commands
{
    public class AssignRoleToUserCommand : BaseRequest<ActionResponse>
    {
        public Guid UserId { get; set; }
        public Guid RoleId { get; set; }
    }

    public class AssignRoleToUserHandler : IRequestHandler<AssignRoleToUserCommand, ActionResponse>
    {
        private readonly IUserCommandRepository userCommandRepository;
        private readonly IUserQueryRepository userQueryRepository;
        private readonly IRoleQueryRepository roleQueryRepository;

        public AssignRoleToUserHandler(
            IUserCommandRepository userCommandRepository,
            IUserQueryRepository userQueryRepository,
            IRoleQueryRepository roleQueryRepository)
        {
            this.userCommandRepository = userCommandRepository;
            this.userQueryRepository = userQueryRepository;
            this.roleQueryRepository = roleQueryRepository;
        }

        public async Task<ActionResponse> Handle(AssignRoleToUserCommand request, CancellationToken cancellationToken)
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

                var role = await roleQueryRepository.GetByIdAsync(request.RoleId, cancellationToken);
                if (role == null)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RoleNotFound;
                    return response;
                }

                user.AddRole(role.Id);

                await userCommandRepository.UpdateAsync(user, cancellationToken);
                await userCommandRepository.SaveAsync(cancellationToken);

                response.IsSuccess = true;
                response.InformationMessage = InformationMessages.OperationSucceeded;
                return response;

            }, operationName: nameof(Handle));
        }
    }
}


