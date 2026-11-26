using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Common;
using MyTimesheetPlatform.Domains.Common;
using MyTimesheetPlatform.Domains.Management.Enumerations;

namespace MyTimesheetPlatform.Domains.Management.Entities
{
    [Table("Roles", Schema = "identity")]
    public class Role : BaseEntity<Guid>
    {
        #region Constructors

        protected Role() : base() { }

        #endregion Constructors

        #region Properties

        [Required(AllowEmptyStrings = false)]
        [StringLength(Constants.StringLengths.FirstName)]
        public virtual string Name { get; private set; } = string.Empty;

        [StringLength(Constants.StringLengths.Description)]
        public virtual string? Description { get; private set; }

        public virtual string? Code { get; private set; }

        public virtual string? Label { get; private set; }

        public virtual RoleType? Type { get; private set; }

        public virtual bool IsActive { get; private set; } = true;

        public virtual bool IsDeleted { get; private set; }

        public virtual ICollection<RoleFeature> RoleFeatures { get; private set; } = new List<RoleFeature>();

        #endregion Properties

        #region Methods

        public static Role Create(string name, string? description = null) => new()
        {
            Name = name,
            Description = description
        };

        public static Role Create(string code, string label, RoleType type, string? description = null) => new()
        {
            Code = code,
            Label = label,
            Type = type,
            Name = label,
            Description = description,
            IsActive = true
        };

        public void Update(string name, string? description = null)
        {
            Name = name;
            Description = description;
        }

        public void Update(string code, string label, RoleType type, bool isActive, string? description = null)
        {
            Code = code;
            Label = label;
            Type = type;
            Name = label;
            IsActive = isActive;
            Description = description;
        }

        public void SetDeleted(bool isDeleted) => IsDeleted = isDeleted;

        public void AddFeature(Guid featureId)
        {
            if (!RoleFeatures.Any(rf => rf.FeatureId == featureId))
            {
                RoleFeatures.Add(RoleFeature.Create(this.Id, featureId));
            }
        }

        public void RemoveFeature(Guid featureId)
        {
            var roleFeature = RoleFeatures.FirstOrDefault(rf => rf.FeatureId == featureId);
            if (roleFeature != null)
            {
                RoleFeatures.Remove(roleFeature);
            }
        }

        #endregion Methods
    }
}
