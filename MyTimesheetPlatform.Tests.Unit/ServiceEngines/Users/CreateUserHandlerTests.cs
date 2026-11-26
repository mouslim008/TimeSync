using FluentAssertions;
using Microsoft.Extensions.Configuration;
using Moq;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Common.Security;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common.Services;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Commands;

namespace MyTimesheetPlatform.Tests.Unit.ServiceEngines.Users
{
    public class CreateUserHandlerTests
    {
        private readonly Mock<IUserCommandRepository> _userCmdRepoMock;
        private readonly Mock<IUserQueryRepository> _userQueryRepoMock;
        private readonly Mock<IRoleCommandRepository> _roleCmdRepoMock;
        private readonly Mock<IRoleQueryRepository> _roleQueryRepoMock;
        private readonly Mock<IEmailService> _emailServiceMock;
        private readonly Mock<IConfiguration> _configMock;
        private readonly Mock<ITokenService> _tokenServiceMock;
        private readonly CreateUserHandler _handler;

        public CreateUserHandlerTests()
        {
            _userCmdRepoMock = new Mock<IUserCommandRepository>();
            _userQueryRepoMock = new Mock<IUserQueryRepository>();
            _roleCmdRepoMock = new Mock<IRoleCommandRepository>();
            _roleQueryRepoMock = new Mock<IRoleQueryRepository>();
            _emailServiceMock = new Mock<IEmailService>();
            _configMock = new Mock<IConfiguration>();
            _tokenServiceMock = new Mock<ITokenService>();

            _handler = new CreateUserHandler(
                _userCmdRepoMock.Object,
                _userQueryRepoMock.Object,
                _roleCmdRepoMock.Object,
                _roleQueryRepoMock.Object,
                _emailServiceMock.Object,
                _configMock.Object,
                _tokenServiceMock.Object);
        }

        [Fact]
        public async Task Handle_WithInvalidEmail_ShouldReturnFailure()
        {
            // Arrange
            var command = new CreateUserCommand { Email = "invalid-email", CallerId = "TestCaller" };

            // Act
            var response = await _handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.InvalidEmailFormat);
        }

        [Fact]
        public async Task Handle_WhenEmailAlreadyExists_ShouldReturnFailure()
        {
            // Arrange
            var command = new CreateUserCommand { Email = "exists@example.com", CallerId = "TestCaller" };
            _userQueryRepoMock.Setup(x => x.ExistByEmailAsync(command.Email, It.IsAny<CancellationToken>()))
                             .ReturnsAsync(true);

            // Act
            var response = await _handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.EmailAlreadyInUse);
        }

        [Fact]
        public async Task Handle_WithValidData_ShouldCreateUserAndAssignRole()
        {
            // Arrange
            var command = new CreateUserCommand
            {
                FirstName = "John",
                LastName = "Doe",
                Email = "john.doe@example.com",
                Password = "X9#vL2*mB!q7rZ",
                Role = UserRoleType.Employee,
                CallerId = "TestCaller"
            };

            _userQueryRepoMock.Setup(x => x.ExistByEmailAsync(command.Email, It.IsAny<CancellationToken>()))
                             .ReturnsAsync(false);
            _userQueryRepoMock.Setup(x => x.AnyAsync(It.IsAny<CancellationToken>()))
                             .ReturnsAsync(true); // There are already users, so take requested role

            var role = Role.Create("Employee");
            _roleQueryRepoMock.Setup(x => x.GetByNameAsync("Employee", It.IsAny<CancellationToken>()))
                             .ReturnsAsync(role);

            _configMock.Setup(x => x["Security:RequireConfirmedEmail"]).Returns("false");

            // Act
            var response = await _handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeTrue();
            _userCmdRepoMock.Verify(x => x.AddAsync(It.IsAny<User>(), It.IsAny<CancellationToken>()), Times.Once);
            _userCmdRepoMock.Verify(x => x.SaveAsync(It.IsAny<CancellationToken>()), Times.Once);
        }

        [Fact]
        public async Task Handle_WhenFirstUser_ShouldBeAdminRegardlessOfRequestedRole()
        {
            // Arrange
            var command = new CreateUserCommand
            {
                FirstName = "Admin",
                LastName = "User",
                Email = "admin@example.com",
<<<<<<< Updated upstream
                Role = UserRoleType.Employee, // Requested User, but first user should be Admin
=======
                Role = UserRoleType.Employee, // Requested Employee, but first user should be Admin
>>>>>>> Stashed changes
                CallerId = "TestCaller"
            };

            _userQueryRepoMock.Setup(x => x.ExistByEmailAsync(command.Email, It.IsAny<CancellationToken>()))
                             .ReturnsAsync(false);
            _userQueryRepoMock.Setup(x => x.AnyAsync(It.IsAny<CancellationToken>()))
                             .ReturnsAsync(false); // EMPTY DB

            var adminRole = Role.Create("Admin");
            _roleQueryRepoMock.Setup(x => x.GetByNameAsync("Admin", It.IsAny<CancellationToken>()))
                             .ReturnsAsync(adminRole);

            // Act
            var response = await _handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeTrue();
            _roleQueryRepoMock.Verify(x => x.GetByNameAsync("Admin", It.IsAny<CancellationToken>()), Times.Once);
        }
    }
}
