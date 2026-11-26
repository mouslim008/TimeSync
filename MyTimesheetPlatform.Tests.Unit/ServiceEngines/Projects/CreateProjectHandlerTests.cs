using FluentAssertions;
using Moq;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.ServiceEngines.Management.Projects.Commands;

namespace MyTimesheetPlatform.Tests.Unit.ServiceEngines.Projects;

public class CreateProjectHandlerTests
{
    private readonly Mock<IProjectCommandRepository> _projectCommandRepository = new();
    private readonly Mock<IProjectQueryRepository> _projectQueryRepository = new();
    private readonly Mock<IAssignmentCommandRepository> _assignmentCommandRepository = new();

    private CreateProjectHandler CreateHandler()
    {
        return new CreateProjectHandler(
            _projectCommandRepository.Object,
            _projectQueryRepository.Object,
            _assignmentCommandRepository.Object);
    }

    [Fact]
    public async Task Handle_WithValidData_ShouldCreateProjectAndAssignmentsWithSingleSave()
    {
        var employeeId = Guid.NewGuid();
        var command = new CreateProjectCommand
        {
            CallerId = "Manager",
            Name = "Client Portal",
            Description = "Build the client portal",
            EstimatedHours = 120,
            AssignedEmployeeIds = [employeeId, employeeId]
        };

        var response = await CreateHandler().Handle(command, CancellationToken.None);

        response.IsSuccess.Should().BeTrue();
        response.Id.Should().NotBeEmpty();
        _projectCommandRepository.Verify(x => x.AddAsync(
            It.Is<Project>(p => p.Name == command.Name && p.BudgetHours == command.EstimatedHours),
            It.IsAny<CancellationToken>()), Times.Once);
        _assignmentCommandRepository.Verify(x => x.AddAsync(
            It.Is<Assignment>(a => a.UserId == employeeId),
            It.IsAny<CancellationToken>()), Times.Once);
        _projectCommandRepository.Verify(x => x.SaveAsync(It.IsAny<CancellationToken>()), Times.Once);
        _assignmentCommandRepository.Verify(x => x.SaveAsync(It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task Handle_WithInvalidEstimatedHours_ShouldReturnFailureWithoutSaving()
    {
        var command = new CreateProjectCommand
        {
            CallerId = "Manager",
            Name = "Client Portal",
            EstimatedHours = 0
        };

        var response = await CreateHandler().Handle(command, CancellationToken.None);

        response.IsSuccess.Should().BeFalse();
        response.WarningMessage.Should().Be(WarningMessages.RequestRequired);
        _projectCommandRepository.Verify(x => x.AddAsync(It.IsAny<Project>(), It.IsAny<CancellationToken>()), Times.Never);
        _projectCommandRepository.Verify(x => x.SaveAsync(It.IsAny<CancellationToken>()), Times.Never);
    }
}
