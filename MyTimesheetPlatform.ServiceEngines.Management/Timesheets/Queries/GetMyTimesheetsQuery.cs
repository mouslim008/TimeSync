using MediatR;
using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Common;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Queries;

public class GetMyTimesheetsQuery : BaseRequest<ListResponse<TimesheetSummaryResponse>>
{
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
}

public class GetMyTimesheetsHandler : IRequestHandler<GetMyTimesheetsQuery, ListResponse<TimesheetSummaryResponse>>
{
    private readonly ApplicationContext context;
    private readonly ICurrentUserService currentUserService;

    public GetMyTimesheetsHandler(ApplicationContext context, ICurrentUserService currentUserService)
    {
        this.context = context;
        this.currentUserService = currentUserService;
    }

    public async Task<ListResponse<TimesheetSummaryResponse>> Handle(GetMyTimesheetsQuery request, CancellationToken cancellationToken)
    {
        return await ExecutionHelper.Proceed(async () =>
        {
            var response = new ListResponse<TimesheetSummaryResponse>();

            if (currentUserService.UserId.IsNullOrWhiteSpace() || !Guid.TryParse(currentUserService.UserId, out var userId))
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.InvalidCallerId;
                return response;
            }

            var query = context.Timesheets
                .Include(t => t.User)
                .Include(t => t.Lines).ThenInclude(l => l.Task).ThenInclude(t => t.Project)
                .Where(t => t.UserId == userId && !t.IsDeleted);

            if (request.StartDate.HasValue)
                query = query.Where(t => t.StartDate >= request.StartDate.Value);

            if (request.EndDate.HasValue)
                query = query.Where(t => t.EndDate <= request.EndDate.Value);

            var items = await query
                .OrderByDescending(t => t.EndDate)
                .ToListAsync(cancellationToken);

            response.Items = items.Select(t => new TimesheetSummaryResponse
            {
                Id = t.Id,
                UserId = t.UserId,
                UserFullName = t.User == null ? string.Empty : $"{t.User.FirstName} {t.User.LastName}".Trim(),
                TimesheetDate = t.TimesheetDate,
                CreationDate = t.CreationDate,
                ModificationDate = t.ModificationDate,
                StartDate = t.StartDate,
                EndDate = t.EndDate,
                TotalHours = t.TotalHours,
                Status = t.Status,
                IsSuccess = true,
                IsPopulated = true,
                Lines = t.Lines.Select(l => new TimesheetLineResponse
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
                }).ToList()
            }).ToList();

            response.TotalCount = response.Items.Count;
            response.IsPopulated = true;
            response.InformationMessage = InformationMessages.OperationSucceeded;
            return response;
        }, operationName: nameof(Handle));
    }
}
