using FluentAssertions;
using System.Net;
using System.Net.Http.Json;
using MyTimesheetPlatform.Common.Security;
using MyTimesheetPlatform.ServiceEngines.Management.Identity.Commands;
using MyTimesheetPlatform.ServiceEngines.Management.Identity.Responses;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Commands;

namespace MyTimesheetPlatform.Tests.Integration;

public class AuthIntegrationTests(CustomWebApplicationFactory<Program> factory) : IntegrationTestBase(factory)
{

    [Fact]
    public async Task Login_WithValidCredentials_ReturnsToken()
    {
        // Arrange: Create a user first
        var email = $"test_{Guid.NewGuid()}@example.com";
        var password = "X9#vL2*mB!q7rZ";

        var createCommand = new CreateUserCommand
        {
            FirstName = "Auth",
            LastName = "Test",
            Email = email,
            Password = password,
            Role = UserRoleType.Employee
        };

        var createResult = await Client.PostAsJsonAsync(GetApiRoute("user"), createCommand);
        createResult.StatusCode.Should().Be(HttpStatusCode.OK);

        var loginCommand = new LoginCommand
        {
            Email = email,
            Password = password
        };

        // Act
        var response = await Client.PostAsJsonAsync(GetApiRoute("auth/login"), loginCommand);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var loginResponse = await response.Content.ReadFromJsonAsync<LoginResponse>();
        loginResponse.Should().NotBeNull();
        loginResponse!.IsSuccess.Should().BeTrue();
        loginResponse.AccessToken.Should().NotBeNullOrEmpty();
    }

    [Fact]
    public async Task Login_WithInvalidCredentials_ReturnsLocalizedErrorMessage_InFrench()
    {
        // Arrange
        var loginCommand = new LoginCommand
        {
            Email = "nonexistent@example.com",
            Password = "Incorrect_7$tP"
        };

        var request = new HttpRequestMessage(HttpMethod.Post, GetApiRoute("auth/login"))
        {
            Content = JsonContent.Create(loginCommand)
        };
        request.Headers.Add("Accept-Language", "fr-FR");

        // Act
        var response = await Client.SendAsync(request);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var loginResponse = await response.Content.ReadFromJsonAsync<LoginResponse>();
        loginResponse.Should().NotBeNull();
        loginResponse!.IsSuccess.Should().BeFalse();

        // "Identifiants invalides." is the translation for "InvalidCredentials" key
        loginResponse.WarningMessage.Should().Be("Identifiants invalides.");
    }
}
