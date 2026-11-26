using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Common.Services;
using MyTimesheetPlatform.ServiceEngines.Management.Identity.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Identity.Commands
{
    public class ForgotPasswordCommand : BaseRequest<StatusResponse>
    {
        #region Properties

        public string Email { get; set; } = string.Empty;

        #endregion Properties

        #region Constructors

        public ForgotPasswordCommand() { }

        public ForgotPasswordCommand(string email) => Email = email;

        #endregion Constructors
    }

    public class ForgotPasswordHandler : IRequestHandler<ForgotPasswordCommand, StatusResponse>
    {
        #region Fields

        private readonly IUserQueryRepository userQueryRepository;
        private readonly IEmailService emailService;

        #endregion Fields

        #region Constructors

        public ForgotPasswordHandler(IUserQueryRepository userQueryRepository, IEmailService emailService)
        {
            this.userQueryRepository = userQueryRepository;
            this.emailService = emailService;
        }

        #endregion Constructors

        #region Methods

        public async Task<StatusResponse> Handle(ForgotPasswordCommand request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                #region Declarations

                StatusResponse response = new StatusResponse();

                #endregion Declarations

                #region Validations

                if (request.IsNull())
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.RequestRequired;
                    return response;
                }

                #endregion Validations

                #region Operations

                // On ne révèle pas si l'email existe pour des raisons de sécurité
                var user = await userQueryRepository.GetByEmailAsync(request.Email, cancellationToken);
                if (user != null)
                {
                    // On génère un token (pourrait être stocké dans une table dédiée ou User)
                    var token = Guid.NewGuid().ToString("N");
                    // Simulation : on pourrait stocker ce token avec une expiration
                    await emailService.SendPasswordResetEmailAsync(user.Email, token);
                }

                response.IsSuccess = true;
                response.InformationMessage = InformationMessages.ResetLinkSent;

                return response;

                #endregion Operations
            }, operationName: nameof(Handle));
        }

        #endregion Methods
    }
}


