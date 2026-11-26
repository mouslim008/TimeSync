using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Domains.Common;

namespace MyTimesheetPlatform.Domains.Management.Entities
{
    [Table("UserRoles", Schema = "identity")]
    public class UserRole : BaseEntity<Guid>
    {
        #region Constructors

        protected UserRole() : base() { }

        #endregion Constructors

        #region Properties

        public virtual Guid UserId { get; private set; }

        public virtual Guid RoleId { get; private set; }

        [ForeignKey(nameof(UserId))]
        public virtual User? User { get; private set; }

        [ForeignKey(nameof(RoleId))]
        public virtual Role? Role { get; private set; }

        #endregion Properties

        #region Methods

        public static UserRole Create(Guid userId, Guid roleId) => new()
        {
            UserId = userId,
            RoleId = roleId
        };

        #endregion Methods
    }
}
