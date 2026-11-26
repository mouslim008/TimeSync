using AutoMapper;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.ServiceEngines.Management.Projects.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Projects
{
    public class ProjectProfile : Profile
    {
        public ProjectProfile()
        {
            CreateMap<Project, ProjectResponse>();
        }
    }
}
