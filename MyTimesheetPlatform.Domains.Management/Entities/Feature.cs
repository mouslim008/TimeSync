using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Common;
using MyTimesheetPlatform.Domains.Common;

namespace MyTimesheetPlatform.Domains.Management.Entities
{
    [Table("Features", Schema = "identity")]
    public class Feature : BaseEntity<Guid>
    {
        #region Constructors

        protected Feature() : base() { }

        #endregion Constructors

        #region Properties

        [Required(AllowEmptyStrings = false)]
        [StringLength(Constants.StringLengths.FirstName)]
        public virtual string Name { get; private set; } = string.Empty;

        [Required(AllowEmptyStrings = false)]
        [StringLength(Constants.StringLengths.Id)]
        public virtual string Code { get; private set; } = string.Empty;

        [StringLength(Constants.StringLengths.Description)]
        public virtual string? Description { get; private set; }

        #endregion Properties

        #region Methods

        public static Feature Create(string name, string code, string? description = null) => new()
        {
            Name = name,
            Code = code,
            Description = description
        };

        public void Update(string name, string code, string? description = null)
        {
            Name = name;
            Code = code;
            Description = description;
        }

        #endregion Methods
    }
}
