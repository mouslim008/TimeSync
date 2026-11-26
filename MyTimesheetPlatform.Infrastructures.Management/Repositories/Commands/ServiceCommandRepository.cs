using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Commands;
using MyTimesheetPlatform.Infrastructures.Common.Repositories.Commands;

namespace MyTimesheetPlatform.Infrastructures.Management.Repositories.Commands;

public class ServiceCommandRepository(ApplicationContext context)
    : CommandRepository<Service>(context), IServiceCommandRepository
{
}
