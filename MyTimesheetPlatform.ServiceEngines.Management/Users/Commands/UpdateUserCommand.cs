using MediatR;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Commands
{
    public class UpdateUserCommand : BaseRequest<ActionResponse>
    {
        public Guid Id { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
    }

    public class UpdateUserHandler : IRequestHandler<UpdateUserCommand, ActionResponse>
    {
        private readonly IUserCommandRepository userCommandRepository;
        private readonly IUserQueryRepository userQueryRepository;

        public UpdateUserHandler(IUserCommandRepository userCommandRepository, IUserQueryRepository userQueryRepository)
        {
            this.userCommandRepository = userCommandRepository;
            this.userQueryRepository = userQueryRepository;
        }

        public async Task<ActionResponse> Handle(UpdateUserCommand request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                var response = new ActionResponse();

                var user = await userQueryRepository.GetByIdAsync(request.Id, cancellationToken);
                if (user == null)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.UserNotFound;
                    return response;
                }

                user.Update(request.FirstName, request.LastName);

                await userCommandRepository.UpdateAsync(user, cancellationToken);
                await userCommandRepository.SaveAsync(cancellationToken);

                response.Id = user.Id;
                response.IsSuccess = true;
                response.InformationMessage = InformationMessages.OperationSucceeded;
                return response;

            }, operationName: nameof(Handle));
        }
    }
}

