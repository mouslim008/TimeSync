using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Domains.Common;

namespace MyTimesheetPlatform.Domains.Management.Entities;

[Table("Tasks", Schema = "management")]
public class WorkTask : BaseEntity<Guid>
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid ProjectId { get; set; }
    public decimal EstimatedHours { get; set; }
    public decimal ConsumedHours { get; set; }
    public Guid? ProjectManagerId { get; set; }
    public DateTime? Deadline { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool IsDeleted { get; set; }

    [ForeignKey(nameof(ProjectId))]
    public Project? Project { get; set; }

    public static WorkTask Create(Guid id, string name, string? description, Guid projectId)
    {
        return new WorkTask
        {
            Id = id,
            Name = name,
            Description = description,
            ProjectId = projectId,
            EstimatedHours = 0,
            ConsumedHours = 0,
            Status = "Active",
            IsDeleted = false
        };
    }
}

