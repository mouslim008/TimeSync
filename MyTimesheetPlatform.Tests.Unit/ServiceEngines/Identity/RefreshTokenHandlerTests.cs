using FluentAssertions;
using Microsoft.Extensions.Configuration;
using Moq;
using System.Security.Claims;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Common.Services;
using MyTimesheetPlatform.ServiceEngines.Management.Identity.Commands;

namespace MyTimesheetPlatform.Tests.Unit.ServiceEngines.Identity
{
    public class RefreshTokenHandlerTests
    {
        private readonly Mock<IUserQueryRepository> _userQueryRepoMock;
        private readonly Mock<IUserCommandRepository> _userCmdRepoMock;
        private readonly Mock<ITokenService> _tokenServiceMock;
        private readonly Mock<IConfiguration> _configMock;
        private readonly RefreshTokenHandler _handler;

        public RefreshTokenHandlerTests()
        {
            _userQueryRepoMock = new Mock<IUserQueryRepository>();
            _userCmdRepoMock = new Mock<IUserCommandRepository>();
            _tokenServiceMock = new Mock<ITokenService>();
            _configMock = new Mock<IConfiguration>();

            _handler = new RefreshTokenHandler(
                _userQueryRepoMock.Object,
                _userCmdRepoMock.Object,
                _tokenServiceMock.Object,
                _configMock.Object);
        }

        [Fact]
        public async Task Handle_WhenAccessTokenIsInvalid_ShouldReturnFailure()
        {
            // Arrange
            var command = new RefreshTokenCommand { AccessToken = "invalid", RefreshToken = "any", CallerId = "Test" };
            _tokenServiceMock.Setup(x => x.GetPrincipalFromExpiredToken(command.AccessToken))
                             .Returns((ClaimsPrincipal)null!);

            // Act
            var response = await _handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.InvalidToken);
        }

        [Fact]
        public async Task Handle_WhenRefreshTokenIsInvalid_ShouldReturnFailure()
        {
            // Arrange
            var userId = Guid.NewGuid();
            var identity = new ClaimsIdentity(new[] { new Claim(ClaimTypes.NameIdentifier, userId.ToString()) });
            var principal = new ClaimsPrincipal(identity);

            var command = new RefreshTokenCommand { AccessToken = "valid_expired", RefreshToken = "wrong_refresh", CallerId = "Test" };
            var user = User.Create("John", "Doe", "john@test.com");
            user.UpdateRefreshToken("correct_refresh", DateTime.UtcNow.AddDays(1));

            _tokenServiceMock.Setup(x => x.GetPrincipalFromExpiredToken(command.AccessToken))
                             .Returns(principal);
            _userQueryRepoMock.Setup(x => x.GetByIdAsync(userId, It.IsAny<CancellationToken>()))
                             .ReturnsAsync(user);

            // Act
            var response = await _handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.InvalidOrExpiredRefreshToken);
        }

        [Fact]
        public async Task Handle_WithValidTokens_ShouldReturnNewTokens()
        {
            // Arrange
            var userId = Guid.NewGuid();
            var identity = new ClaimsIdentity(new[] { new Claim(ClaimTypes.NameIdentifier, userId.ToString()) });
            var principal = new ClaimsPrincipal(identity);

            var refreshToken = "valid_refresh";
            var command = new RefreshTokenCommand { AccessToken = "valid_expired", RefreshToken = refreshToken, CallerId = "Test" };
            var user = User.Create("John", "Doe", "john@test.com");
            user.UpdateRefreshToken(refreshToken, DateTime.UtcNow.AddDays(1));

            _tokenServiceMock.Setup(x => x.GetPrincipalFromExpiredToken(command.AccessToken))
                             .Returns(principal);
            _userQueryRepoMock.Setup(x => x.GetByIdAsync(userId, It.IsAny<CancellationToken>()))
                             .ReturnsAsync(user);

            _tokenServiceMock.Setup(x => x.GenerateAccessToken(user)).Returns("new_access");
            _tokenServiceMock.Setup(x => x.GenerateRefreshToken()).Returns("new_refresh");

            _configMock.Setup(x => x["Jwt:AccessTokenDurationInMinutes"]).Returns("60");
            _configMock.Setup(x => x["Jwt:RefreshTokenDurationInDays"]).Returns("7");

            // Act
            var response = await _handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeTrue();
            response.AccessToken.Should().Be("new_access");
            response.RefreshToken.Should().Be("new_refresh");
            _userCmdRepoMock.Verify(x => x.UpdateAsync(user, It.IsAny<CancellationToken>()), Times.Once);
        }
    }
}
