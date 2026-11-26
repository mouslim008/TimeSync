using MediatR;
using Microsoft.Extensions.Configuration;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Common.Services;
using MyTimesheetPlatform.ServiceEngines.Management.Identity.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Identity.Commands
{
    public class LoginCommand : BaseRequest<LoginResponse>
    {
        #region Properties

        /// <summary>
        /// Adresse email de l'utilisateur.
        /// </summary>
        /// <example>admin@corporate.internal</example>
        public string Email { get; set; } = string.Empty;

        /// <summary>
        /// Mot de passe de l'utilisateur.
        /// </summary>
        /// <example>K#2pL*9vB!q7rZ</example>
        public string Password { get; set; } = string.Empty;

        #endregion Properties
    }

    public class LoginHandler : IRequestHandler<LoginCommand, LoginResponse>
    {
        #region Fields

        private readonly IUserQueryRepository userQueryRepository;
        private readonly IUserCommandRepository userCommandRepository;
        private readonly ITokenService tokenService;
        private readonly IConfiguration configuration;

        #endregion Fields

        #region Constructors

        public LoginHandler(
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

        public async Task<LoginResponse> Handle(LoginCommand request, CancellationToken cancellationToken)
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

                var user = await userQueryRepository.GetByEmailAsync(request.Email, cancellationToken);

                if (user.IsNull())
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.InvalidCredentials;
                    return response;
                }

                // Vérification du Lockout
                if (user!.IsLockedOut)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = string.Format(WarningMessages.AccountLocked, user.LockoutEnd?.ToString("HH:mm:ss"));
                    return response;
                }

                if (!user.IsActive)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.AccountInactive;
                    return response;
                }

                // Optionnel: Vérification de l'email si configuré
                bool requireConfirmedEmail = bool.Parse(configuration["Security:RequireConfirmedEmail"] ?? "false");
                if (requireConfirmedEmail && !user.EmailConfirmed)
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.EmailConfirmationRequired;
                    return response;
                }

                // Vérification du mot de passe
                if (string.IsNullOrEmpty(user.PasswordHash) || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
                {
                    int maxAttempts = int.Parse(configuration["Security:MaxFailedAttempts"] ?? "5");
                    int lockoutMins = int.Parse(configuration["Security:LockoutDurationInMinutes"] ?? "15");

                    user.RegisterFailedLogin(maxAttempts, lockoutMins);
                    await userCommandRepository.UpdateAsync(user, cancellationToken);
                    await userCommandRepository.SaveAsync(cancellationToken);

                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.InvalidCredentials;
                    return response;
                }

                #endregion Validations

                #region Operations

                if (response.IsSuccess)
                {
                    var accessToken = tokenService.GenerateAccessToken(user!);
                    var refreshToken = tokenService.GenerateRefreshToken();

                    var refreshTokenExpiryDays = int.Parse(configuration["Jwt:RefreshTokenDurationInDays"] ?? "7");
                    user!.UpdateRefreshToken(refreshToken, DateTime.UtcNow.AddDays(refreshTokenExpiryDays));
                    user!.UpdateLastLoginDate();

                    await userCommandRepository.UpdateAsync(user, cancellationToken);
                    await userCommandRepository.SaveAsync(cancellationToken);

                    var expiryInMinutes = double.Parse(configuration["Jwt:AccessTokenDurationInMinutes"] ?? "60");

                    response.AccessToken = accessToken;
                    response.RefreshToken = refreshToken;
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


