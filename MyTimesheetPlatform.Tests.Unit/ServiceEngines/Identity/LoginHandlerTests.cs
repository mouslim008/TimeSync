using FluentAssertions;
using Microsoft.Extensions.Configuration;
using Moq;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.ServiceEngines.Common.Services;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Management.Identity.Commands;

namespace MyTimesheetPlatform.Tests.Unit.ServiceEngines.Identity
{
    public class LoginHandlerTests
    {
        private readonly Mock<IUserQueryRepository> _userQueryRepoMock;
        private readonly Mock<IUserCommandRepository> _userCmdRepoMock;
        private readonly Mock<ITokenService> _tokenServiceMock;
        private readonly Mock<IConfiguration> _configMock;
        private readonly LoginHandler _handler;

        public LoginHandlerTests()
        {
            _userQueryRepoMock = new Mock<IUserQueryRepository>();
            _userCmdRepoMock = new Mock<IUserCommandRepository>();
            _tokenServiceMock = new Mock<ITokenService>();
            _configMock = new Mock<IConfiguration>();

            _handler = new LoginHandler(
                _userQueryRepoMock.Object,
                _userCmdRepoMock.Object,
                _tokenServiceMock.Object,
                _configMock.Object);
        }

        [Fact]
        public async Task Handle_WhenUserNotFound_ShouldReturnInvalidCredentials()
        {
            // Arrange
            var command = new LoginCommand { Email = "nonexistent@test.com", Password = "any", CallerId = "Test" };
            _userQueryRepoMock.Setup(x => x.GetByEmailAsync(command.Email, It.IsAny<CancellationToken>()))
                             .ReturnsAsync((User)null!);

            // Act
            var response = await _handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.InvalidCredentials);
        }

        [Fact]
        public async Task Handle_WhenPasswordIsIncorrect_ShouldIncrementFailedAttempts()
        {
            // Arrange
            var password = "G*7xT!q2#Lp9vR";
            var wrongPassword = "Incorrect_4$mM";
            var hashed = BCrypt.Net.BCrypt.HashPassword(password);
            var user = User.Create("John", "Doe", "john@test.com", hashed);

            var command = new LoginCommand { Email = user.Email, Password = wrongPassword, CallerId = "Test" };

            _userQueryRepoMock.Setup(x => x.GetByEmailAsync(command.Email, It.IsAny<CancellationToken>()))
                             .ReturnsAsync(user);

            _configMock.Setup(x => x["Security:MaxFailedAttempts"]).Returns("3");
            _configMock.Setup(x => x["Security:LockoutDurationInMinutes"]).Returns("15");

            // Act
            var response = await _handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.InvalidCredentials);
            user.AccessFailedCount.Should().Be(1);
            _userCmdRepoMock.Verify(x => x.UpdateAsync(user, It.IsAny<CancellationToken>()), Times.Once);
        }

        [Fact]
        public async Task Handle_WhenAccountIsLocked_ShouldReturnLockedMessage()
        {
            // Arrange
            var user = User.Create("John", "Doe", "john@test.com", "any");
            // Manually lock user
            user.RegisterFailedLogin(1, 15);

            var command = new LoginCommand { Email = user.Email, Password = "any", CallerId = "Test" };

            _userQueryRepoMock.Setup(x => x.GetByEmailAsync(command.Email, It.IsAny<CancellationToken>()))
                             .ReturnsAsync(user);

            // Act
            var response = await _handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.AccountLocked);
        }

        [Fact]
        public async Task Handle_WithValidCredentials_ShouldReturnTokens()
        {
            // Arrange
            var password = "K#2pL*9vB!q7rZ";
            var hashed = BCrypt.Net.BCrypt.HashPassword(password);
            var user = User.Create("John", "Doe", "john@test.com", hashed);

            var command = new LoginCommand { Email = user.Email, Password = password, CallerId = "Test" };

            _userQueryRepoMock.Setup(x => x.GetByEmailAsync(command.Email, It.IsAny<CancellationToken>()))
                             .ReturnsAsync(user);

            _tokenServiceMock.Setup(x => x.GenerateAccessToken(user)).Returns("access_token");
            _tokenServiceMock.Setup(x => x.GenerateRefreshToken()).Returns("refresh_token");

            _configMock.Setup(x => x["Jwt:AccessTokenDurationInMinutes"]).Returns("60");
            _configMock.Setup(x => x["Jwt:RefreshTokenDurationInDays"]).Returns("7");

            // Act
            var response = await _handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeTrue();
            response.AccessToken.Should().Be("access_token");
            response.RefreshToken.Should().Be("refresh_token");
            user.RefreshToken.Should().Be("refresh_token");
        }
    }
}
