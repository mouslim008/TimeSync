using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Roles.Commands
{
    public class UpdateRoleCommand : BaseRequest<ActionResponse>
    {
        #region Properties

        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }

        #endregion Properties
    }

    public class UpdateRoleHandler : IRequestHandler<UpdateRoleCommand, ActionResponse>
    {
        #region Fields

        private readonly IRoleCommandRepository roleCommandRepository;
        private readonly IRoleQueryRepository roleQueryRepository;

        #endregion Fields

        #region Constructors

        public UpdateRoleHandler(IRoleCommandRepository roleCommandRepository, IRoleQueryRepository roleQueryRepository)
        {
            this.roleCommandRepository = roleCommandRepository;
            this.roleQueryRepository = roleQueryRepository;
        }

        #endregion Constructors

        #region Methods

        public async Task<ActionResponse> Handle(UpdateRoleCommand request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ActionResponse();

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

                var role = await roleQueryRepository.GetByIdAsync(request.Id, cancellationToken);
                if (role.IsNull())
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RoleNotFound;
                    return response;
                }

                if (response.IsSuccess)
                {
                    role!.Update(request.Name, request.Description);
                    await roleCommandRepository.UpdateAsync(role, cancellationToken);
                    await roleCommandRepository.SaveAsync(cancellationToken);

                    response.Id = role.Id;
                    response.IsSuccess = true;
                    response.IsPopulated = true;
                    response.InformationMessage = InformationMessages.OperationSucceeded;
                }

                return response;

            }, operationName: nameof(Handle));
        }

        #endregion Methods
    }
}


