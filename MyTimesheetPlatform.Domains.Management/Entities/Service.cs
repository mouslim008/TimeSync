using System.ComponentModel.DataAnnotations.Schema;
using MyTimesheetPlatform.Domains.Common;

namespace MyTimesheetPlatform.Domains.Management.Entities;

[Table("Services", Schema = "management")]
public class Service : BaseEntity<Guid>
{
    public string Code { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? ResponsibleId { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsDeleted { get; set; }
}

