using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Common;
using MyTimesheetPlatform.Domains.Common;

namespace MyTimesheetPlatform.Domains.Management.Entities
{
    [Table("Users", Schema = "identity")]
    public class User : BaseEntity<Guid>
    {
        #region Constructors

        protected User() : base() { }

        #endregion Constructors

        #region Properties

        [Required(AllowEmptyStrings = false)]
        [StringLength(Constants.StringLengths.FirstName)]
        public virtual string FirstName { get; private set; } = string.Empty;

        [Required(AllowEmptyStrings = false)]
        [StringLength(Constants.StringLengths.LastName)]
        public virtual string LastName { get; private set; } = string.Empty;

        [Required(AllowEmptyStrings = false)]
        [StringLength(Constants.StringLengths.ElectronicAddress)]
        public virtual string Email { get; private set; } = string.Empty;

        public virtual string? PasswordHash { get; private set; }

        public virtual string? RefreshToken { get; private set; }

        public virtual DateTime? RefreshTokenExpiryTime { get; private set; }

        public virtual string? Phone { get; private set; }

        public virtual DateTime? HireDate { get; private set; }

        public virtual string? Matricule { get; private set; }

        public virtual Guid? ServiceId { get; private set; }

        public virtual Guid? ManagerId { get; private set; }

        public virtual bool IsActive { get; private set; } = true;

        public virtual bool EmailConfirmed { get; private set; } = true;

        public virtual bool MustChangePassword { get; private set; } = false;

        public virtual string? EmailConfirmationToken { get; private set; }

        public virtual int AccessFailedCount { get; private set; }

        public virtual DateTimeOffset? LockoutEnd { get; private set; }

        public virtual DateTime? LastLoginDate { get; private set; }

        public virtual DateTime? LastActivityDate { get; private set; }

        public virtual bool IsDeleted { get; private set; }

        public virtual string? ProfileImage { get; private set; }

        public virtual ICollection<UserRole> UserRoles { get; private set; } = new List<UserRole>();

        public virtual ICollection<Assignment> Assignments { get; private set; } = new List<Assignment>();

        public virtual ICollection<Timesheet> Timesheets { get; private set; } = new List<Timesheet>();

        public virtual ICollection<Notification> Notifications { get; private set; } = new List<Notification>();

        #endregion Properties

        #region Methods

        public static User Create(string firstName, string lastName, string email, string? passwordHash = null) => new()
        {
            FirstName = firstName,
            LastName = lastName,
            Email = email,
            PasswordHash = passwordHash,
            IsActive = true,
            EmailConfirmed = true,
            AccessFailedCount = 0
        };

        public void Update(string firstName, string lastName)
        {
            FirstName = firstName;
            LastName = lastName;
        }

        public void SetEmail(string email)
        {
            Email = email;
        }

        public void SetPhone(string? phone) => Phone = phone;

        public void SetHireDate(DateTime? hireDate) => HireDate = hireDate;

        public void SetMatricule(string? matricule) => Matricule = matricule;

        public void SetService(Guid? serviceId) => ServiceId = serviceId;

        public void SetManager(Guid? managerId) => ManagerId = managerId;

        public void SetDeleted(bool isDeleted) => IsDeleted = isDeleted;

        public void ChangePassword(string passwordHash, bool mustChangePassword = false)
        {
            PasswordHash = passwordHash;
            MustChangePassword = mustChangePassword;
        }

        public void UpdateRefreshToken(string refreshToken, DateTime expiryTime)
        {
            RefreshToken = refreshToken;
            RefreshTokenExpiryTime = expiryTime;
        }

        public void RevokeRefreshToken()
        {
            RefreshToken = null;
            RefreshTokenExpiryTime = null;
        }

        public void UpdateLastLoginDate()
        {
            LastLoginDate = DateTime.UtcNow;
            LastActivityDate = DateTime.UtcNow;
            AccessFailedCount = 0;
            LockoutEnd = null;
        }

        public void UpdateLastActivityDate()
        {
            LastActivityDate = DateTime.UtcNow;
        }

        public void SetStatus(bool isActive)
        {
            IsActive = isActive;
        }

        public void SetProfileImage(string? profileImage)
        {
            ProfileImage = profileImage;
        }

        public void AddRole(Guid roleId)
        {
            if (!UserRoles.Any(ur => ur.RoleId == roleId))
            {
                UserRoles.Add(UserRole.Create(this.Id, roleId));
            }
        }

        public void RemoveRole(Guid roleId)
        {
            var userRole = UserRoles.FirstOrDefault(ur => ur.RoleId == roleId);
            if (userRole != null)
            {
                UserRoles.Remove(userRole);
            }
        }

        public void ConfirmEmail()
        {
            EmailConfirmed = true;
            EmailConfirmationToken = null;
        }

        public void SetEmailConfirmationToken(string token)
        {
            EmailConfirmationToken = token;
        }

        public void RegisterFailedLogin(int maxAttempts, int lockoutMinutes)
        {
            AccessFailedCount++;
            if (AccessFailedCount >= maxAttempts)
            {
                LockoutEnd = DateTimeOffset.UtcNow.AddMinutes(lockoutMinutes);
            }
        }

        public void ResetAccessFailedCount()
        {
            AccessFailedCount = 0;
            LockoutEnd = null;
        }

        public bool IsLockedOut => LockoutEnd.HasValue && LockoutEnd.Value > DateTimeOffset.UtcNow;

        #endregion Methods
    }
}