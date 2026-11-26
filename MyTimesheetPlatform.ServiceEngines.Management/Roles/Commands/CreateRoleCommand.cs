using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Roles.Commands
{
    public class CreateRoleCommand : BaseRequest<ActionResponse>
    {
        #region Properties

        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }

        #endregion Properties
    }

    public class CreateRoleHandler : IRequestHandler<CreateRoleCommand, ActionResponse>
    {
        #region Fields

        private readonly IRoleCommandRepository roleCommandRepository;
        private readonly IRoleQueryRepository roleQueryRepository;

        #endregion Fields

        #region Constructors

        public CreateRoleHandler(IRoleCommandRepository roleCommandRepository, IRoleQueryRepository roleQueryRepository)
        {
            this.roleCommandRepository = roleCommandRepository;
            this.roleQueryRepository = roleQueryRepository;
        }

        #endregion Constructors

        #region Methods

        public async Task<ActionResponse> Handle(CreateRoleCommand request, CancellationToken cancellationToken)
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

                if (string.IsNullOrWhiteSpace(request.Name))
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RoleNameRequired;
                    return response;
                }

                var existing = await roleQueryRepository.GetByNameAsync(request.Name, cancellationToken);
                if (existing != null)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RoleNameAlreadyInUse;
                    return response;
                }

                if (response.IsSuccess)
                {
                    var role = Role.Create(request.Name, request.Description);
                    await roleCommandRepository.AddAsync(role, cancellationToken);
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


