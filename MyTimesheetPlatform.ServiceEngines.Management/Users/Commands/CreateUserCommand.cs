using MediatR;
using Microsoft.Extensions.Configuration;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Common.Security;
using MyTimesheetPlatform.Common.Validation;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common;

using MyTimesheetPlatform.ServiceEngines.Common.Services;

namespace MyTimesheetPlatform.ServiceEngines.Management.Users.Commands
{
    public class CreateUserCommand : BaseRequest<ActionResponse>
    {
        #region Properties

        public string FirstName { get; set; } = string.Empty;

        public string LastName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string? Password { get; set; }
        public string? Phone { get; set; }
        public string? Matricule { get; set; }
        public DateTime? HireDate { get; set; }
        public UserRoleType Role { get; set; } = UserRoleType.Employee;

        #endregion Properties
    }

    public class CreateUserHandler : IRequestHandler<CreateUserCommand, ActionResponse>
    {
        #region Fields

        private readonly IUserCommandRepository userCommandRepository;
        private readonly IUserQueryRepository userQueryRepository;
        private readonly IRoleCommandRepository roleCommandRepository;
        private readonly IRoleQueryRepository roleQueryRepository;
        private readonly IEmailService emailService;
        private readonly IConfiguration configuration;
        private readonly ITokenService tokenService;

        #endregion Fields

        #region Constructors

        public CreateUserHandler(
            IUserCommandRepository userCommandRepository,
            IUserQueryRepository userQueryRepository,
            IRoleCommandRepository roleCommandRepository,
            IRoleQueryRepository roleQueryRepository,
            IEmailService emailService,
            IConfiguration configuration,
            ITokenService tokenService)
        {
            this.userCommandRepository = userCommandRepository;
            this.userQueryRepository = userQueryRepository;
            this.roleCommandRepository = roleCommandRepository;
            this.roleQueryRepository = roleQueryRepository;
            this.emailService = emailService;
            this.configuration = configuration;
            this.tokenService = tokenService;
        }

        #endregion Constructors

        #region Methods

        public async Task<ActionResponse> Handle(CreateUserCommand request, CancellationToken cancellationToken)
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

                if (!EmailValidator.IsValid(request.Email))
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.InvalidEmailFormat;
                    return response;
                }

                if (await userQueryRepository.ExistByEmailAsync(request.Email, cancellationToken))
                {
                    response.IsSuccess = false;
                    response.WarningMessage = WarningMessages.EmailAlreadyInUse;
                    return response;
                }

                string? passwordHash = null;
                if (!string.IsNullOrEmpty(request.Password))
                {
                    (bool isPasswordValid, string? passwordErrorMessage) = PasswordValidator.Validate(request.Password);
                    if (!isPasswordValid)
                    {
                        response.IsSuccess = false;
                        response.WarningMessage = passwordErrorMessage;
                        return response;
                    }

                    passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);
                }

                #endregion Validations

                #region Operations

                if (response.IsSuccess)
                {
                    var anyUser = await userQueryRepository.AnyAsync(cancellationToken);
                    var roleType = !anyUser ? UserRoleType.Admin : request.Role;

                    var user = User.Create(request.FirstName, request.LastName, request.Email, passwordHash);

                    // Gestion de la confirmation d'email
                    bool requireConfirmedEmail = bool.Parse(configuration["Security:RequireConfirmedEmail"] ?? "false");
                    if (requireConfirmedEmail)
                    {
                        var confirmationToken = Guid.NewGuid().ToString("N");
                        user.SetEmailConfirmationToken(confirmationToken);
                        // Envoi de l'email (on ne bloque pas forcément si l'envoi échoue, mais on pourrait)
                        await emailService.SendConfirmationEmailAsync(user.Email, confirmationToken);
                    }
                    else
                    {
                        user.ConfirmEmail(); // On confirme d'office si non requis
                    }

                    var roleName = roleType.ToString();
                    var role = await roleQueryRepository.GetByNameAsync(roleName, cancellationToken);

                    if (role == null)
                    {
                        role = Role.Create(roleName, $"Default {roleName} role");
                        await roleCommandRepository.AddAsync(role, cancellationToken);
                        await roleCommandRepository.SaveAsync(cancellationToken);
                    }

                    user.AddRole(role.Id);

                    user.SetPhone(request.Phone);
                    user.SetMatricule(request.Matricule);
                    user.SetHireDate(request.HireDate);

                    await userCommandRepository.AddAsync(user, cancellationToken);
                    await userCommandRepository.SaveAsync(cancellationToken);

                    response.Id = user.Id;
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
