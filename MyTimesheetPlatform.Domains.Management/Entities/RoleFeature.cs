using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Domains.Common;

namespace MyTimesheetPlatform.Domains.Management.Entities
{
    [Table("RoleFeatures", Schema = "identity")]
    public class RoleFeature : BaseEntity<Guid>
    {
        #region Constructors

        protected RoleFeature() : base() { }

        #endregion Constructors

        #region Properties

        public virtual Guid RoleId { get; private set; }

        public virtual Guid FeatureId { get; private set; }

        [ForeignKey(nameof(RoleId))]
        public virtual Role? Role { get; private set; }

        [ForeignKey(nameof(FeatureId))]
        public virtual Feature? Feature { get; private set; }

        #endregion Properties

        #region Methods

        public static RoleFeature Create(Guid roleId, Guid featureId) => new()
        {
            RoleId = roleId,
            FeatureId = featureId
        };

        #endregion Methods
    }
}
