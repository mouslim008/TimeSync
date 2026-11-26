using NetArchTest.Rules;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Infrastructures.Management.Repositories.Commands;
using MyTimesheetPlatform.ServiceEngines.Management.Users.Queries;
using Xunit;

namespace MyTimesheetPlatform.Tests.Architecture;

public class ArchitectureTests
{
    [Fact]
    public void Domain_Should_Not_Have_Dependency_On_Other_Projects()
    {
        var result = Types.InAssembly(typeof(User).Assembly)
            .ShouldNot()
            .HaveDependencyOnAll("MyTimesheetPlatform.Infrastructures", "MyTimesheetPlatform.ServiceEngines", "MyTimesheetPlatform.Services")
            .GetResult();

        Assert.True(result.IsSuccessful, "Domain should not depend on other layers");
    }

    [Fact]
    public void ServiceEngines_Should_Not_Have_Dependency_On_Services()
    {
        var result = Types.InAssembly(typeof(ExistUserQuery).Assembly)
            .ShouldNot()
            .HaveDependencyOn("MyTimesheetPlatform.Services")
            .GetResult();

        Assert.True(result.IsSuccessful, "ServiceEngines should not depend on Services layer");
    }

    [Fact]
    public void Infrastructure_Should_Not_Have_Dependency_On_ServiceEngines()
    {
        var result = Types.InAssembly(typeof(UserCommandRepository).Assembly)
            .ShouldNot()
            .HaveDependencyOn("MyTimesheetPlatform.ServiceEngines")
            .GetResult();

        Assert.True(result.IsSuccessful, "Infrastructure should not depend on ServiceEngines layer");
    }
}
