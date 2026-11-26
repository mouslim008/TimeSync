using MediatR;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Roles.Commands
{
    public class RevokeFeatureFromRoleCommand : BaseRequest<ActionResponse>
    {
        public Guid RoleId { get; set; }
        public Guid FeatureId { get; set; }
    }

    public class RevokeFeatureFromRoleHandler : IRequestHandler<RevokeFeatureFromRoleCommand, ActionResponse>
    {
        private readonly IRoleCommandRepository roleCommandRepository;
        private readonly IRoleQueryRepository roleQueryRepository;

        public RevokeFeatureFromRoleHandler(
            IRoleCommandRepository roleCommandRepository,
            IRoleQueryRepository roleQueryRepository)
        {
            this.roleCommandRepository = roleCommandRepository;
            this.roleQueryRepository = roleQueryRepository;
        }

        public async Task<ActionResponse> Handle(RevokeFeatureFromRoleCommand request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ActionResponse();

                var role = await roleQueryRepository.GetByIdAsync(request.RoleId, cancellationToken);
                if (role == null)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RoleNotFound;
                    return response;
                }

                role.RemoveFeature(request.FeatureId);

                await roleCommandRepository.UpdateAsync(role, cancellationToken);
                await roleCommandRepository.SaveAsync(cancellationToken);

                response.IsSuccess = true;
                response.InformationMessage = InformationMessages.OperationSucceeded;
                return response;

            }, operationName: nameof(Handle));
        }
    }
}


