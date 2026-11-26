using AutoMapper;
using FluentAssertions;
using Moq;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Queries;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Responses;

namespace MyTimesheetPlatform.Tests.Unit.ServiceEngines.Users
{
    public class GetUserByIdHandlerTests
    {
        private readonly Mock<IUserQueryRepository> _userRepoMock;
        private readonly Mock<IMapper> _mapperMock;
        private readonly GetUserByIdHandler _handler;

        public GetUserByIdHandlerTests()
        {
            _userRepoMock = new Mock<IUserQueryRepository>();
            _mapperMock = new Mock<IMapper>();
            _handler = new GetUserByIdHandler(_userRepoMock.Object, _mapperMock.Object);
        }

        [Fact]
        public async Task Handle_WithNullRequest_ShouldReturnFailure()
        {
            // Arrange & Act
            var response = await _handler.Handle(null!, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.RequestRequired);
        }

        [Fact]
        public async Task Handle_WithMissingCallerId_ShouldReturnFailure()
        {
            // Arrange
            var query = new GetUserByIdQuery(Guid.NewGuid()) { CallerId = "" };

            // Act
            var response = await _handler.Handle(query, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.CallerIdRequired);
        }

        [Fact]
        public async Task Handle_WhenUserNotFound_ShouldReturnUserNotFound()
        {
            // Arrange
            var userId = Guid.NewGuid();
            var query = new GetUserByIdQuery(userId) { CallerId = "TestCaller" };

            _userRepoMock.Setup(x => x.GetByIdAsync(userId, It.IsAny<CancellationToken>()))
                         .ReturnsAsync((User)null!);

            // Act
            var response = await _handler.Handle(query, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.UserNotFound);
        }

        [Fact]
        public async Task Handle_WhenUserExists_ShouldReturnMappedUser()
        {
            // Arrange
            var userId = Guid.NewGuid();
            var query = new GetUserByIdQuery(userId) { CallerId = "TestCaller" };
            var user = User.Create("John", "Doe", "john@test.com");
            var userResponse = new UserResponse { Id = userId, IsSuccess = true };

            _userRepoMock.Setup(x => x.GetByIdAsync(userId, It.IsAny<CancellationToken>()))
                         .ReturnsAsync(user);

            _mapperMock.Setup(x => x.Map<UserResponse>(user))
                       .Returns(userResponse);

            // Act
            var response = await _handler.Handle(query, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeTrue();
            response.IsPopulated.Should().BeTrue();
            response.Id.Should().Be(userId);
        }
    }
}
