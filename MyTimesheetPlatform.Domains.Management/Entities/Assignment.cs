using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Domains.Common;

namespace MyTimesheetPlatform.Domains.Management.Entities;

[Table("Assignments", Schema = "management")]
public class Assignment : BaseEntity<Guid>
{
    public Guid UserId { get; set; }
    public Guid ProjectId { get; set; }
    public string ProjectRole { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsDeleted { get; set; }

    [ForeignKey(nameof(UserId))]
    public User? User { get; set; }

    [ForeignKey(nameof(ProjectId))]
    public Project? Project { get; set; }

    public static Assignment Create(Guid id, Guid userId, Guid projectId)
    {
        return new Assignment
        {
            Id = id,
            UserId = userId,
            ProjectId = projectId,
            ProjectRole = "Employee",
            StartDate = DateTime.UtcNow,
            IsActive = true,
            IsDeleted = false
        };
    }
}

