using MediatR;
using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Enumerations;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Queries;

public class GetTimesheetDetailQuery : BaseRequest<TimesheetDetailResponse>
{
    public Guid TimesheetId { get; set; }
}

public class GetTimesheetDetailHandler : IRequestHandler<GetTimesheetDetailQuery, TimesheetDetailResponse>
{
    private readonly ApplicationContext context;

    public GetTimesheetDetailHandler(ApplicationContext context)
    {
        this.context = context;
    }

    public async Task<TimesheetDetailResponse> Handle(GetTimesheetDetailQuery request, CancellationToken cancellationToken)
    {
        return await ExecutionHelper.Proceed(async () =>
        {
            var response = new TimesheetDetailResponse();

            if (request.IsNull())
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.RequestRequired;
                return response;
            }

            var timesheet = await context.Timesheets
                .Include(t => t.User)
                .Include(t => t.Lines)
                    .ThenInclude(l => l.Task)
                    .ThenInclude(t => t.Project)
                .FirstOrDefaultAsync(t => t.Id == request.TimesheetId, cancellationToken);

            if (timesheet == null)
            {
                response.IsSuccess = false;
                response.WarningMessage = "TimesheetNotFound";
                return response;
            }

            var validations = await context.Validations
                .Where(v => v.TimesheetId == request.TimesheetId && !v.IsDeleted)
                .OrderBy(v => v.ValidationLevel)
                .ThenBy(v => v.Order)
                .ToListAsync(cancellationToken);

            response.Id = timesheet.Id;
            response.UserId = timesheet.UserId;
            response.UserFullName = timesheet.User == null ? string.Empty : $"{timesheet.User.FirstName} {timesheet.User.LastName}".Trim();
            response.TimesheetDate = timesheet.TimesheetDate;
            response.StartDate = timesheet.StartDate;
            response.EndDate = timesheet.EndDate;
            response.Status = timesheet.Status;
            response.TotalHours = timesheet.TotalHours;
            response.Comment = timesheet.Comment;
            response.Lines = timesheet.Lines.Select(l => new TimesheetLineResponse
            {
                Id = l.Id,
                TaskId = l.TaskId,
                TaskName = l.Task?.Name,
                ProjectName = l.Task?.Project?.Name,
                WorkDate = l.WorkDate,
                StartTime = l.StartTime,
                Break1Duration = l.Break1Duration,
                Break2Duration = l.Break2Duration,
                EndTime = l.EndTime,
                WorkedHours = l.WorkedHours,
                Description = l.Description
            }).ToList();

            response.Validations = validations.Select(v => new TimesheetValidationItemResponse
            {
                Id = v.Id,
                ValidatorId = v.ValidatorId,
                Status = v.Status,
                ValidationLevel = v.ValidationLevel,
                Comment = v.Comment,
                ValidationDate = v.ValidationDate
            }).ToList();

            response.IsPopulated = true;
            response.InformationMessage = InformationMessages.OperationSucceeded;
            return response;
        }, operationName: nameof(Handle));
    }
}

