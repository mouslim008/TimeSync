using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Commands
{
    public class DeleteUserCommand : BaseRequest<ActionResponse>
    {
        #region Properties

        public Guid Id { get; set; }

        #endregion Properties

        #region Constructors

        public DeleteUserCommand() { }

        public DeleteUserCommand(Guid id) => Id = id;

        #endregion Constructors
    }

    public class DeleteUserHandler : IRequestHandler<DeleteUserCommand, ActionResponse>
    {
        #region Fields

        private readonly IUserQueryRepository userQueryRepository;
        private readonly IUserCommandRepository userCommandRepository;

        #endregion Fields

        #region Constructors

        public DeleteUserHandler(
            IUserQueryRepository userQueryRepository,
            IUserCommandRepository userCommandRepository)
        {
            this.userQueryRepository = userQueryRepository;
            this.userCommandRepository = userCommandRepository;
        }

        #endregion Constructors

        #region Methods

        public async Task<ActionResponse> Handle(DeleteUserCommand request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                #region Declarations

                ActionResponse response = new ActionResponse();

                #endregion Declarations

                #region Validations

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

                var user = await userQueryRepository.GetByIdAsync(request.Id, cancellationToken);

                if (user.IsNull())
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.UserNotFound;
                    return response;
                }

                #endregion Validations

                #region Operations

                if (response.IsSuccess)
                {
                    await userCommandRepository.DeleteAsync(user!, cancellationToken);
                    await userCommandRepository.SaveAsync(cancellationToken);

                    response.Id = user!.Id;
                    response.IsSuccess = true;
                    response.IsPopulated = true;
                    response.InformationMessage = InformationMessages.OperationSucceeded;
                }

                return response;

                #endregion Operations
            }, operationName: nameof(Handle));
        }

        #endregion Methods
    }
}
