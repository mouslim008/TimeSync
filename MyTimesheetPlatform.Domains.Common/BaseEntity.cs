using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Common;
using MyTimesheetPlatform.Common.Extensions;

namespace MyTimesheetPlatform.Domains.Common
{
    public abstract class BaseEntity<TId> : IBaseEntity where TId : struct
    {
        #region Constructors

        public BaseEntity()
        {
        }

        #endregion Constructors

        #region Properties

        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public virtual TId Id { get; protected set; }

        public virtual DateTime CreationDate { get; set; }

        [Required(AllowEmptyStrings = false)]
        [StringLength(Constants.StringLengths.Id)]
        public virtual string CreatedById { get; set; } = string.Empty;

        [Required(AllowEmptyStrings = false)]
        [StringLength(Constants.StringLengths.FullName)]
        public virtual string CreatedByFullName { get; set; } = string.Empty;

        public virtual DateTime? ModificationDate { get; set; }

        [StringLength(Constants.StringLengths.Id)]
        public virtual string? ModifiedById { get; set; }

        [StringLength(Constants.StringLengths.FullName)]
        public virtual string? ModifiedByFullName { get; set; }

        [Timestamp]
        public virtual byte[] RowVersion { get; set; } = Array.Empty<byte>();

        #endregion Properties

        #region Overrided methods

        public override bool Equals(object? obj)
        {
            if (this.IsNull() || obj.IsNull())
            {
                return false;
            }

            if (this.GetType() != obj.GetType())
            {
                return false;
            }

            if (obj is not BaseEntity<TId> other)
            {
                return false;
            }

            if (ReferenceEquals(this, other))
            {
                return true;
            }

            if (this.Id.Equals(default(TId)) || other.Id.Equals(default(TId)))
            {
                return false;
            }

            return Id.Equals(other.Id);
        }

        public override int GetHashCode()
        {
            unchecked
            {
                int hashCode = 41 * 59 + base.GetHashCode();

                if (!this.Id.Equals(default(TId)))
                {
                    hashCode = hashCode * 59 + this.Id.GetHashCode();
                }
                if (this.RowVersion.IsNotNull())
                {
                    hashCode = hashCode * 59 + this.RowVersion.GetHashCode();
                }
                if (!this.CreationDate.Equals(default))
                {
                    hashCode = hashCode * 59 + this.CreationDate.GetHashCode();
                }
                if (this.ModificationDate.HasValue)
                {
                    hashCode = hashCode * 59 + this.ModificationDate.GetHashCode();
                }

                return hashCode * 59;
            }
        }

        #endregion Overrided methods

        #region Operators

        public static bool operator ==(BaseEntity<TId>? left, BaseEntity<TId>? right)
        {
            if (left is null && right is null)
                return true;

            if (left is null || right is null)
                return false;

            return left.Equals(right);
        }

        public static bool operator !=(BaseEntity<TId>? left, BaseEntity<TId>? right)
        {
            return !(left == right);
        }

        #endregion Operators
    }
}