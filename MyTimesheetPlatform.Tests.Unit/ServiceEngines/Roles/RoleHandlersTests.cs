using AutoMapper;
using FluentAssertions;
using Moq;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Management.Roles.Commands;
using MyTimesheetPlatform.ServiceEngines.Management.Roles.Queries;
using MyTimesheetPlatform.ServiceEngines.Management.Roles.Responses;

namespace MyTimesheetPlatform.Tests.Unit.ServiceEngines.Roles
{
    public class RoleQueryHandlersTests
    {
        private readonly Mock<IRoleQueryRepository> _roleQueryRepoMock;
        private readonly Mock<IMapper> _mapperMock;

        public RoleQueryHandlersTests()
        {
            _roleQueryRepoMock = new Mock<IRoleQueryRepository>();
            _mapperMock = new Mock<IMapper>();
        }

        [Fact]
        public async Task GetAllRoles_WithCallerId_ShouldReturnRoles()
        {
            // Range
            var handler = new GetAllRolesHandler(_roleQueryRepoMock.Object, _mapperMock.Object);
            var query = new GetAllRolesQuery { CallerId = "Test" };
            var roles = new List<Role> { Role.Create("Admin") };

            _roleQueryRepoMock.Setup(x => x.GetAllAsync(It.IsAny<CancellationToken>()))
                             .ReturnsAsync(roles);
            _mapperMock.Setup(x => x.Map<List<RoleResponse>>(It.IsAny<List<Role>>()))
                       .Returns(new List<RoleResponse> { new RoleResponse { Name = "Admin" } });

            // Act
            var response = await handler.Handle(query, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeTrue();
            response.Items.Should().NotBeEmpty();
        }

        [Fact]
        public async Task GetRoleById_WhenNotFound_ShouldReturnError()
        {
            // Range
            var roleId = Guid.NewGuid();
            var handler = new GetRoleByIdHandler(_roleQueryRepoMock.Object, _mapperMock.Object);
            var query = new GetRoleByIdQuery(roleId) { CallerId = "Test" };

            _roleQueryRepoMock.Setup(x => x.GetByIdAsync(roleId, It.IsAny<CancellationToken>()))
                             .ReturnsAsync((Role)null!);

            // Act
            var response = await handler.Handle(query, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.RoleNotFound);
        }
    }

    public class RoleCommandHandlersTests
    {
        private readonly Mock<IRoleQueryRepository> _roleQueryRepoMock;
        private readonly Mock<IRoleCommandRepository> _roleCmdRepoMock;

        public RoleCommandHandlersTests()
        {
            _roleQueryRepoMock = new Mock<IRoleQueryRepository>();
            _roleCmdRepoMock = new Mock<IRoleCommandRepository>();
        }

        [Fact]
        public async Task CreateRole_WhenNameAlreadyExists_ShouldReturnError()
        {
            // Range
            var handler = new CreateRoleHandler(_roleCmdRepoMock.Object, _roleQueryRepoMock.Object);
            var command = new CreateRoleCommand { Name = "ExistingRole", CallerId = "Test" };

            _roleQueryRepoMock.Setup(x => x.GetByNameAsync("ExistingRole", It.IsAny<CancellationToken>()))
                             .ReturnsAsync(Role.Create("ExistingRole"));

            // Act
            var response = await handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeFalse();
            response.WarningMessage.Should().Be(WarningMessages.RoleNameAlreadyInUse);
        }

        [Fact]
        public async Task CreateRole_WithValidData_ShouldAddAndSave()
        {
            // Range
            var handler = new CreateRoleHandler(_roleCmdRepoMock.Object, _roleQueryRepoMock.Object);
            var command = new CreateRoleCommand { Name = "NewRole", CallerId = "Test" };

            _roleQueryRepoMock.Setup(x => x.GetByNameAsync("NewRole", It.IsAny<CancellationToken>()))
                             .ReturnsAsync((Role)null!);

            // Act
            var response = await handler.Handle(command, CancellationToken.None);

            // Assert
            response.IsSuccess.Should().BeTrue();
            _roleCmdRepoMock.Verify(x => x.AddAsync(It.IsAny<Role>(), It.IsAny<CancellationToken>()), Times.Once);
            _roleCmdRepoMock.Verify(x => x.SaveAsync(It.IsAny<CancellationToken>()), Times.Once);
        }
    }
}
