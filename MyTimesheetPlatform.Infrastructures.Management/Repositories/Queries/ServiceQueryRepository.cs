using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Repositories.Queries;
using MyTimesheetPlatform.Infrastructures.Common.Repositories.Queries;

namespace MyTimesheetPlatform.Infrastructures.Management.Repositories.Queries;

public class ServiceQueryRepository(ApplicationContext context)
    : QueryRepository<Service, Guid>(context), IServiceQueryRepository
{
}
