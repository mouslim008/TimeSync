using FluentAssertions;
using System.Net;
using System.Net.Http.Json;
using MyTimesheetPlatform.Common.Security;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Commands;

namespace MyTimesheetPlatform.Tests.Integration;

public class UserIntegrationTests(CustomWebApplicationFactory<Program> factory) : IntegrationTestBase(factory)
{

    [Fact]
    public async Task CreateUser_ReturnsSuccess()
    {
        // Arrange
        var command = new CreateUserCommand
        {
            FirstName = "Test",
            LastName = "User",
            Email = "testuser@example.com",
            Password = "X9#vL2*mB!q7rZ",
            Role = UserRoleType.Employee
        };

        // Act
        var response = await Client.PostAsJsonAsync(GetApiRoute("user"), command);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var actionResponse = await response.Content.ReadFromJsonAsync<ActionResponse>();
        actionResponse.Should().NotBeNull();
        actionResponse!.IsSuccess.Should().BeTrue();
    }
}
