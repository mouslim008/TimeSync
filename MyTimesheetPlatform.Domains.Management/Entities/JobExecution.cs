using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Domains.Common;

namespace MyTimesheetPlatform.Domains.Management.Entities
{
    [Table("JobExecutions", Schema = "audit")]
    public class JobExecution : BaseEntity<Guid>
    {
        #region Constructors

        protected JobExecution() : base() { }

        #endregion

        #region Properties

        [Required]
        [StringLength(100)]
        public virtual string JobName { get; private set; } = string.Empty;

        public virtual DateTime StartDate { get; private set; }

        public virtual DateTime? EndDate { get; private set; }

        [Required]
        [StringLength(20)]
        public virtual string Status { get; private set; } = "Running";

        public virtual int RecordsImpacted { get; private set; }

        public virtual string? ErrorMessage { get; private set; }

        public virtual long? DurationMs { get; private set; }

        #endregion

        #region Methods

        public static JobExecution Create(string jobName)
        {
            var execution = new JobExecution
            {
                JobName = jobName,
                StartDate = DateTime.UtcNow,
                Status = "Running",
                CreatedById = "System",
                CreatedByFullName = "Background Job Server",
                CreationDate = DateTime.UtcNow
            };
            return execution;
        }

        public void Complete(int recordsImpacted)
        {
            EndDate = DateTime.UtcNow;
            Status = "Success";
            RecordsImpacted = recordsImpacted;
            DurationMs = (long)(EndDate.Value - StartDate).TotalMilliseconds;
        }

        public void Fail(string errorMessage, int recordsImpacted = 0)
        {
            EndDate = DateTime.UtcNow;
            Status = "Failure";
            ErrorMessage = errorMessage;
            RecordsImpacted = recordsImpacted;
            DurationMs = (long)(EndDate.Value - StartDate).TotalMilliseconds;
        }

        #endregion
    }
}
