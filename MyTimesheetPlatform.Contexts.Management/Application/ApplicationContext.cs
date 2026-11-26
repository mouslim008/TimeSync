using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Common;
using MyTimesheetPlatform.Domains.Common;
using MyTimesheetPlatform.Domains.Management.Entities;

namespace MyTimesheetPlatform.Contexts.Management.Application
{
    //constructor
    public class ApplicationContext(
        DbContextOptions<ApplicationContext> options,
        ICurrentUserService currentUserService) : DbContext(options)
    {
        public DbSet<User> Users => Set<User>();
        public DbSet<Role> Roles => Set<Role>();
        public DbSet<Feature> Features => Set<Feature>();
        public DbSet<UserRole> UserRoles => Set<UserRole>();
        public DbSet<RoleFeature> RoleFeatures => Set<RoleFeature>();
        public DbSet<JobExecution> JobExecutions => Set<JobExecution>();
        public DbSet<Service> Services => Set<Service>();
        public DbSet<Project> Projects => Set<Project>();
        public DbSet<Assignment> Assignments => Set<Assignment>();
        public DbSet<WorkTask> Tasks => Set<WorkTask>();
        public DbSet<Timesheet> Timesheets => Set<Timesheet>();
        public DbSet<TimesheetLine> TimesheetLines => Set<TimesheetLine>();
        public DbSet<Notification> Notifications => Set<Notification>();
        public DbSet<Validation> Validations => Set<Validation>();
        public DbSet<AuditTrail> AuditTrails => Set<AuditTrail>();
        public DbSet<OutboxMessage> OutboxMessages => Set<OutboxMessage>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            
            modelBuilder.Entity<Feature>().HasIndex(f => f.Code).IsUnique();
            modelBuilder.Entity<Role>().HasIndex(r => r.Name).IsUnique();
            modelBuilder.Entity<UserRole>().HasIndex(ur => new { ur.UserId, ur.RoleId }).IsUnique();
            modelBuilder.Entity<RoleFeature>().HasIndex(rf => new { rf.RoleId, rf.FeatureId }).IsUnique();
            modelBuilder.Entity<Service>().HasIndex(s => s.Code).IsUnique();
            modelBuilder.Entity<Project>().HasIndex(p => p.Code).IsUnique();
            modelBuilder.Entity<Assignment>().HasIndex(a => new { a.UserId, a.ProjectId }).IsUnique();
            modelBuilder.Entity<Validation>().HasIndex(v => new { v.TimesheetId, v.ValidationLevel }).IsUnique();
        }

        public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            var userId = currentUserService.UserId ?? "System";
            var fullName = currentUserService.FullName ?? "System";
            var now = DateTime.UtcNow;

            var auditEntries = OnBeforeSaveChanges(userId, fullName, now);

          
            var entries = ChangeTracker.Entries<IBaseEntity>();
            foreach (var entry in entries)
            {
                if (entry.State == EntityState.Added) { entry.Entity.CreationDate = now; entry.Entity.CreatedById = userId; entry.Entity.CreatedByFullName = fullName; }
                if (entry.State == EntityState.Modified) { entry.Entity.ModificationDate = now; entry.Entity.ModifiedById = userId; entry.Entity.ModifiedByFullName = fullName; }
            }

            var result = await base.SaveChangesAsync(cancellationToken);
            await OnAfterSaveChanges(auditEntries);
            return result;
        }

        private List<AuditEntry> OnBeforeSaveChanges(string userId, string fullName, DateTime now)
        {
            ChangeTracker.DetectChanges();
            var auditEntries = new List<AuditEntry>();
            foreach (var entry in ChangeTracker.Entries())
            {
                if (entry.Entity is AuditTrail || entry.Entity is OutboxMessage || entry.State == EntityState.Detached || entry.State == EntityState.Unchanged)
                    continue;

                var auditEntry = new AuditEntry(entry)
                {
                    EntityName = entry.Entity.GetType().Name,
                    UserId = userId,
                    FullName = fullName,
                    Action = entry.State.ToString(),
                    CreationDate = now
                };
                auditEntries.Add(auditEntry);

                foreach (var property in entry.Properties)
                {
                    string propertyName = property.Metadata.Name;
                    if (property.Metadata.IsPrimaryKey()) { auditEntry.KeyValues[propertyName] = property.CurrentValue!; continue; }

                    switch (entry.State)
                    {
                        case EntityState.Added: auditEntry.NewValues[propertyName] = property.CurrentValue!; break;
                        case EntityState.Deleted: auditEntry.OldValues[propertyName] = property.OriginalValue!; break;
                        case EntityState.Modified:
                            if (property.IsModified) { auditEntry.ChangedColumns.Add(propertyName); auditEntry.OldValues[propertyName] = property.OriginalValue!; auditEntry.NewValues[propertyName] = property.CurrentValue!; }
                            break;
                    }
                }
            }
            return auditEntries;
        }

        private Task OnAfterSaveChanges(List<AuditEntry> auditEntries)
        {
            if (auditEntries == null || auditEntries.Count == 0) return Task.CompletedTask;

            foreach (var auditEntry in auditEntries)
            {
                var trail = AuditTrail.Create(auditEntry.EntityName, System.Text.Json.JsonSerializer.Serialize(auditEntry.KeyValues), auditEntry.Action);
                trail.OldValues = auditEntry.OldValues.Count == 0 ? null : System.Text.Json.JsonSerializer.Serialize(auditEntry.OldValues);
                trail.NewValues = auditEntry.NewValues.Count == 0 ? null : System.Text.Json.JsonSerializer.Serialize(auditEntry.NewValues);
                trail.AffectedColumns = auditEntry.ChangedColumns.Count == 0 ? null : string.Join(";", auditEntry.ChangedColumns);
                trail.CreatedById = auditEntry.UserId;
                trail.CreatedByFullName = auditEntry.FullName;
                trail.CreationDate = auditEntry.CreationDate;
                AuditTrails.Add(trail);
            }
            return base.SaveChangesAsync();
        }

        private class AuditEntry(Microsoft.EntityFrameworkCore.ChangeTracking.EntityEntry entry)
        {
            public string EntityName { get; set; } = string.Empty;
            public string UserId { get; set; } = string.Empty;
            public string FullName { get; set; } = string.Empty;
            public string Action { get; set; } = string.Empty;
            public DateTime CreationDate { get; set; }
            public Dictionary<string, object> KeyValues { get; } = new();
            public Dictionary<string, object> OldValues { get; } = new();
            public Dictionary<string, object> NewValues { get; } = new();
            public List<string> ChangedColumns { get; } = new();
        }
    }
}