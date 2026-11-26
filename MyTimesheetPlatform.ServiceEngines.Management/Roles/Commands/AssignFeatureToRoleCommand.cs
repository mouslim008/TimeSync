using MediatR;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Roles.Commands
{
    public class AssignFeatureToRoleCommand : BaseRequest<ActionResponse>
    {
        public Guid RoleId { get; set; }
        public Guid FeatureId { get; set; }
    }

    public class AssignFeatureToRoleHandler : IRequestHandler<AssignFeatureToRoleCommand, ActionResponse>
    {
        private readonly IRoleCommandRepository roleCommandRepository;
        private readonly IRoleQueryRepository roleQueryRepository;
        private readonly IFeatureQueryRepository featureQueryRepository;

        public AssignFeatureToRoleHandler(
            IRoleCommandRepository roleCommandRepository,
            IRoleQueryRepository roleQueryRepository,
            IFeatureQueryRepository featureQueryRepository)
        {
            this.roleCommandRepository = roleCommandRepository;
            this.roleQueryRepository = roleQueryRepository;
            this.featureQueryRepository = featureQueryRepository;
        }

        public async Task<ActionResponse> Handle(AssignFeatureToRoleCommand request, CancellationToken cancellationToken)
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

                var feature = await featureQueryRepository.GetByIdAsync(request.FeatureId, cancellationToken);
                if (feature == null)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.FeatureNotFound;
                    return response;
                }

                role.AddFeature(feature.Id);

                await roleCommandRepository.UpdateAsync(role, cancellationToken);
                await roleCommandRepository.SaveAsync(cancellationToken);

                response.IsSuccess = true;
                response.InformationMessage = InformationMessages.OperationSucceeded;
                return response;

            }, operationName: nameof(Handle));
        }
    }
}


