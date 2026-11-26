using AutoMapper;
using MyTimesheetPlatform.ServiceEngines.Management.Features;
using MyTimesheetPlatform.ServiceEngines.Management.Roles;
using MyTimesheetPlatform.ServiceEngines.Management.Users;

namespace MyTimesheetPlatform.ServiceEngines.Management
{
    public static class MappingConfiguration
    {
        #region Fields

        private static readonly Lazy<IMapper> lazyMapper = new Lazy<IMapper>(() =>
        {
            MapperConfiguration mapperConfiguration = new MapperConfiguration(mc =>
            {
                mc.ShouldMapProperty = p => p.GetMethod.IsPublic || p.GetMethod.IsAssembly;

                mc.AddProfile<UserProfile>();
                mc.AddProfile<RoleProfile>();
                mc.AddProfile<FeatureProfile>();
            }, Microsoft.Extensions.Logging.Abstractions.NullLoggerFactory.Instance);

            IMapper iMapper = mapperConfiguration.CreateMapper();

            return iMapper;
        });

        #endregion Fields

        #region Properties

        public static IMapper Mapper => lazyMapper.Value;

        #endregion Properties
    }
}
