using AutoMapper;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.ServiceEngines.Management.Features.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Features
{
    public class FeatureProfile : Profile
    {
        public FeatureProfile()
        {
            CreateMap<Feature, FeatureResponse>();
        }
    }
}
