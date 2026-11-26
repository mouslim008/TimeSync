using AutoMapper;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.ServiceEngines.Management.WorkTasks.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.WorkTasks
{
    public class WorkTaskProfile : Profile
    {
        public WorkTaskProfile()
        {
            CreateMap<WorkTask, WorkTaskResponse>();
        }
    }
}
