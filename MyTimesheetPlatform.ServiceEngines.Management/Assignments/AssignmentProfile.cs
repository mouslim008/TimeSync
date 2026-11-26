using AutoMapper;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.ServiceEngines.Management.Assignments.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Assignments
{
    public class AssignmentProfile : Profile
    {
        public AssignmentProfile()
        {
            CreateMap<Assignment, AssignmentResponse>();
        }
    }
}
