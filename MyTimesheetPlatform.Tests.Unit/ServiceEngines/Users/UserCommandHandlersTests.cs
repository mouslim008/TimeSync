using FluentAssertions;
using Moq;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Commands;

namespace MyTimesheetPlatform.Tests.Unit.ServiceEngines.Users
{
    public class UserCommandHandlersTests
    {
        private readonly Mock<IUserQueryRepository> _userQueryRepoMock;
        private readonly Mock<IUserCommandRepository> _userCmdRepoMock;

        public UserCommandHandlersTests()
        {
            _userQueryRepoMock = new Mock<IUserQueryRepository>();
            _userCmdRepoMock = new Mock<IUserCommandRepository>();
        }

        #region DeleteUserHandler Tests

        [Fact]
        public async Task Delete_WhenUserNotFound_ShouldReturnError()
        {
            // Range
            var userId = Guid.NewGuid();
            var handler = new DeleteUserHandler(_userQueryRepoMock.Object, _userCmdRepoMock.Object);
            var command = new DeleteUserCommand(userId) { CallerId = "TestCaller" };

            _userQueryRepoMock.Setup(x => x.GetByIdAsync(userId, It.IsAny<CancellationToken>()))
                             .ReturnsAsync((User)null!);

            // Act
            var response = await handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.UserNotFound);
        }

        [Fact]
        public async Task Delete_WhenUserExists_ShouldExecuteDeleteAndSave()
        {
            // Range
            var userId = Guid.NewGuid();
            var handler = new DeleteUserHandler(_userQueryRepoMock.Object, _userCmdRepoMock.Object);
            var command = new DeleteUserCommand(userId) { CallerId = "TestCaller" };
            var user = User.Create("John", "Doe", "john@test.com");

            _userQueryRepoMock.Setup(x => x.GetByIdAsync(userId, It.IsAny<CancellationToken>()))
                             .ReturnsAsync(user);

            // Act
            var response = await handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeTrue();
            _userCmdRepoMock.Verify(x => x.DeleteAsync(user, It.IsAny<CancellationToken>()), Times.Once);
            _userCmdRepoMock.Verify(x => x.SaveAsync(It.IsAny<CancellationToken>()), Times.Once);
        }

        #endregion

        #region UpdateUserHandler Tests

        [Fact]
        public async Task Update_WhenUserExists_ShouldCallUpdateMethod()
        {
            // Range
            var userId = Guid.NewGuid();
            var handler = new UpdateUserHandler(_userCmdRepoMock.Object, _userQueryRepoMock.Object);
            var command = new UpdateUserCommand { Id = userId, FirstName = "New", LastName = "Name", CallerId = "Test" };
            var user = User.Create("Old", "Old", "old@test.com");

            _userQueryRepoMock.Setup(x => x.GetByIdAsync(userId, It.IsAny<CancellationToken>()))
                             .ReturnsAsync(user);

            // Act
            var response = await handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeTrue();
            user.FirstName.Should().Be("New");
            user.LastName.Should().Be("Name");
            _userCmdRepoMock.Verify(x => x.UpdateAsync(user, It.IsAny<CancellationToken>()), Times.Once);
        }

        #endregion
    }
}
