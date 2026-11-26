namespace MyTimesheetPlatform.Domains.Common
{
    public interface IBaseEntity
    {
        #region Properties

        public DateTime CreationDate { get; set; }

        public string CreatedById { get; set; }

        public string CreatedByFullName { get; set; }

        public DateTime? ModificationDate { get; set; }

        public string? ModifiedById { get; set; }

        public string? ModifiedByFullName { get; set; }

        public byte[] RowVersion { get; set; }

        #endregion Properties
    }
}
