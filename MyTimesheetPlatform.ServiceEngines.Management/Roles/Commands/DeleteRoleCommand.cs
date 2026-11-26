using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Roles.Commands
{
    public class DeleteRoleCommand : BaseRequest<ActionResponse>
    {
        #region Properties

        public Guid Id { get; set; }

        #endregion Properties

        #region Constructors

        public DeleteRoleCommand() { }
        public DeleteRoleCommand(Guid id) => Id = id;

        #endregion Constructors
    }

    public class DeleteRoleHandler : IRequestHandler<DeleteRoleCommand, ActionResponse>
    {
        #region Fields

        private readonly IRoleCommandRepository roleCommandRepository;
        private readonly IRoleQueryRepository roleQueryRepository;

        #endregion Fields

        #region Constructors

        public DeleteRoleHandler(IRoleCommandRepository roleCommandRepository, IRoleQueryRepository roleQueryRepository)
        {
            this.roleCommandRepository = roleCommandRepository;
            this.roleQueryRepository = roleQueryRepository;
        }

        #endregion Constructors

        #region Methods

        public async Task<ActionResponse> Handle(DeleteRoleCommand request, CancellationToken cancellationToken)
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
                    await roleCommandRepository.DeleteAsync(role!, cancellationToken);
                    await roleCommandRepository.SaveAsync(cancellationToken);

                    response.Id = role!.Id;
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


