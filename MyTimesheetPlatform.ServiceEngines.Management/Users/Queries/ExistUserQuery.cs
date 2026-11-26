using MediatR;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Queries
{
    public class ExistUserQuery : BaseRequest<ExistResponse>
    {
        #region Properties

        public string Email { get; set; } = string.Empty;

        #endregion Properties

        #region Constructors

        public ExistUserQuery() { }

        public ExistUserQuery(string email) => Email = email;

        #endregion Constructors
    }

    public class ExistUserHandler : IRequestHandler<ExistUserQuery, ExistResponse>
    {
        #region Fields

        private readonly IUserQueryRepository userQueryRepository;

        #endregion Fields

        #region Constructors

        public ExistUserHandler(IUserQueryRepository userQueryRepository)
        {
            this.userQueryRepository = userQueryRepository;
        }

        #endregion Constructors

        #region Methods

        public async Task<ExistResponse> Handle(ExistUserQuery request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                #region Declarations

                ExistResponse response = new ExistResponse();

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

                #endregion Validations

                #region Operations

                if (response.IsSuccess)
                {
                    response.Exists = await userQueryRepository.ExistByEmailAsync(request.Email, cancellationToken);
                    response.IsSuccess = true;
                    response.IsPopulated = response.Exists;
                    response.InformationMessage = InformationMessages.OperationSucceeded;
                }

                return response;

                #endregion Operations
            }, operationName: nameof(Handle));
        }

        #endregion Methods
    }
}

