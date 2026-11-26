using MediatR;
using Microsoft.Extensions.Configuration;
using System.Security.Claims;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Common.Services;
using MyTimesheetPlatform.ServiceEngines.Management.Identity.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Identity.Commands
{
    public class RefreshTokenCommand : BaseRequest<LoginResponse>
    {
        #region Properties

        public string AccessToken { get; set; } = string.Empty;

        public string RefreshToken { get; set; } = string.Empty;

        #endregion Properties
    }

    public class RefreshTokenHandler : IRequestHandler<RefreshTokenCommand, LoginResponse>
    {
        #region Fields

        private readonly IUserQueryRepository userQueryRepository;
        private readonly IUserCommandRepository userCommandRepository;
        private readonly ITokenService tokenService;
        private readonly IConfiguration configuration;

        #endregion Fields

        #region Constructors

        public RefreshTokenHandler(
            IUserQueryRepository userQueryRepository,
            IUserCommandRepository userCommandRepository,
            ITokenService tokenService,
            IConfiguration configuration)
        {
            this.userQueryRepository = userQueryRepository;
            this.userCommandRepository = userCommandRepository;
            this.tokenService = tokenService;
            this.configuration = configuration;
        }

        #endregion Constructors

        #region Methods

        public async Task<LoginResponse> Handle(RefreshTokenCommand request, CancellationToken cancellationToken)
        {
            return await ExecutionHelper.Proceed(async () =>
            {
                #region Declarations

                LoginResponse response = new LoginResponse();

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

                var principal = tokenService.GetPrincipalFromExpiredToken(request.AccessToken);
                if (principal == null)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.InvalidToken;
                    return response;
                }

                var userIdString = principal.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out var userId))
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.InvalidTokenClaims;
                    return response;
                }

                var user = await userQueryRepository.GetByIdAsync(userId, cancellationToken);
                if (user.IsNull())
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.UserNotFound;
                    return response;
                }

                if (user!.RefreshToken != request.RefreshToken || user.RefreshTokenExpiryTime <= DateTime.UtcNow)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.InvalidOrExpiredRefreshToken;
                    return response;
                }

                #endregion Validations

                #region Operations

                if (response.IsSuccess)
                {
                    var newAccessToken = tokenService.GenerateAccessToken(user!);
                    var newRefreshToken = tokenService.GenerateRefreshToken();

                    var refreshTokenExpiryDays = int.Parse(configuration["Jwt:RefreshTokenDurationInDays"] ?? "7");
                    user!.UpdateRefreshToken(newRefreshToken, DateTime.UtcNow.AddDays(refreshTokenExpiryDays));

                    await userCommandRepository.UpdateAsync(user, cancellationToken);
                    await userCommandRepository.SaveAsync(cancellationToken);

                    var expiryInMinutes = double.Parse(configuration["Jwt:AccessTokenDurationInMinutes"] ?? "60");

                    response.AccessToken = newAccessToken;
                    response.RefreshToken = newRefreshToken;
                    response.ExpiresAt = DateTime.UtcNow.AddMinutes(expiryInMinutes);

                    response.IsSuccess = true;
                    response.InformationMessage = InformationMessages.OperationSucceeded;
                }

                return response;

                #endregion Operations
            }, operationName: nameof(Handle));
        }

        #endregion Methods
    }
}
