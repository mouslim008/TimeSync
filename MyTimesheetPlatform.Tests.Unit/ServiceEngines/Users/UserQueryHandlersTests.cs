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
    public class GetAllUsersHandlerTests
    {
        private readonly Mock<IUserQueryRepository> _userRepoMock;
        private readonly Mock<IMapper> _mapperMock;
        private readonly GetAllUsersHandler _handler;

        public GetAllUsersHandlerTests()
        {
            _userRepoMock = new Mock<IUserQueryRepository>();
            _mapperMock = new Mock<IMapper>();
            _handler = new GetAllUsersHandler(_userRepoMock.Object, _mapperMock.Object);
        }

        [Fact]
        public async Task Handle_WithMissingCallerId_ShouldReturnFailure()
        {
            // Arrange
            var query = new GetAllUsersQuery { CallerId = "" };

            // Act
            var response = await _handler.Handle(query, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.CallerIdRequired);
        }

        [Fact]
        public async Task Handle_WhenUsersExist_ShouldReturnPopulatedList()
        {
            // Arrange
            var query = new GetAllUsersQuery { CallerId = "TestCaller" };
            var users = new List<User> { User.Create("John", "Doe", "john@test.com") };
            var userResponses = new List<UserResponse> { new UserResponse { Id = users[0].Id } };

            _userRepoMock.Setup(x => x.GetAllAsync(It.IsAny<CancellationToken>()))
                         .ReturnsAsync(users);

            _mapperMock.Setup(x => x.Map<List<UserResponse>>(It.IsAny<List<User>>()))
                       .Returns(userResponses);

            // Act
            var response = await _handler.Handle(query, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeTrue();
            response.IsPopulated.Should().BeTrue();
            response.Items.Should().HaveCount(1);
        }
    }

    public class GetUserByEmailHandlerTests
    {
        private readonly Mock<IUserQueryRepository> _userRepoMock;
        private readonly Mock<IMapper> _mapperMock;
        private readonly GetUserByEmailHandler _handler;

        public GetUserByEmailHandlerTests()
        {
            _userRepoMock = new Mock<IUserQueryRepository>();
            _mapperMock = new Mock<IMapper>();
            _handler = new GetUserByEmailHandler(_userRepoMock.Object, _mapperMock.Object);
        }

        [Fact]
        public async Task Handle_WithEmptyEmail_ShouldReturnFailure()
        {
            // Arrange
            var query = new GetUserByEmailQuery("");

            // Act
            var response = await _handler.Handle(query, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.EmailRequired);
        }

        [Fact]
        public async Task Handle_WhenUserNotFound_ShouldReturnUserNotFound()
        {
            // Arrange
            var query = new GetUserByEmailQuery("notfound@example.com") { CallerId = "TestCaller" };
            _userRepoMock.Setup(x => x.GetByEmailAsync(query.Email, It.IsAny<CancellationToken>()))
                         .ReturnsAsync((User)null!);

            // Act
            var response = await _handler.Handle(query, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.UserNotFound);
        }

        [Fact]
        public async Task Handle_WhenUserExists_ShouldReturnUser()
        {
            // Arrange
            var query = new GetUserByEmailQuery("exists@example.com") { CallerId = "TestCaller" };
            var user = User.Create("John", "Doe", query.Email);

            _userRepoMock.Setup(x => x.GetByEmailAsync(query.Email, It.IsAny<CancellationToken>()))
                         .ReturnsAsync(user);

            // Act
            var response = await _handler.Handle(query, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeTrue();
            _mapperMock.Verify(x => x.Map(user, It.IsAny<UserResponse>()), Times.Once);
        }
    }
}
