using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Domains.Common;

namespace MyTimesheetPlatform.Domains.Management.Entities;

[Table("Projects", Schema = "management")]
public class Project : BaseEntity<Guid>
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Client { get; set; }
    public decimal BudgetHours { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public Guid? ProjectManagerId { get; set; }
    public bool IsArchived { get; set; }
    public bool IsDeleted { get; set; }

    public ICollection<Assignment> Assignments { get; set; } = new List<Assignment>();
    public ICollection<WorkTask> Tasks { get; set; } = new List<WorkTask>();

    public static Project Create(Guid id, string code, string name, string? description, decimal budgetHours)
    {
        return new Project
        {
            Id = id,
            Code = code,
            Name = name,
            Description = description,
            BudgetHours = budgetHours,
            StartDate = DateTime.UtcNow,
            Status = "Active",
            IsArchived = false,
            IsDeleted = false
        };
    }
}

