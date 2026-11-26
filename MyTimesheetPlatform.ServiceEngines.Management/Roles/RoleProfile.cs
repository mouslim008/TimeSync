using AutoMapper;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.ServiceEngines.Management.Roles.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Roles
{
    public class RoleProfile : Profile
    {
        public RoleProfile()
        {
            CreateMap<Role, RoleResponse>()
                .ForMember(dest => dest.Features, opt => opt.MapFrom(src => src.RoleFeatures.Select(rf => rf.Feature)));
        }
    }
}
