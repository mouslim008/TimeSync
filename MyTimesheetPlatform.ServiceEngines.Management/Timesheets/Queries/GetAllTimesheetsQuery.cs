using MediatR;
using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Queries;

public class GetAllTimesheetsQuery : BaseRequest<ListResponse<TimesheetSummaryResponse>>
{
}

public class GetAllTimesheetsHandler : IRequestHandler<GetAllTimesheetsQuery, ListResponse<TimesheetSummaryResponse>>
{
    private readonly ApplicationContext context;

    public GetAllTimesheetsHandler(ApplicationContext context)
    {
        this.context = context;
    }

    public async Task<ListResponse<TimesheetSummaryResponse>> Handle(GetAllTimesheetsQuery request, CancellationToken cancellationToken)
    {
        return await ExecutionHelper.Proceed(async () =>
        {
            var response = new ListResponse<TimesheetSummaryResponse>();

            if (request.IsNull())
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.RequestRequired;
                return response;
            }

            var timesheets = await context.Timesheets
                .Include(t => t.User)
                .Include(t => t.Lines)
                    .ThenInclude(l => l.Task)
                    .ThenInclude(t => t.Project)
                .Where(t => !t.IsDeleted)
                .OrderByDescending(t => t.EndDate)
                .ToListAsync(cancellationToken);

            response.Items = timesheets.Select(t => new TimesheetSummaryResponse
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
                Lines = t.Lines.Where(l => !l.IsDeleted).Select(l => new TimesheetLineResponse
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
            response.IsPopulated = response.Items.Count > 0;
            response.InformationMessage = InformationMessages.OperationSucceeded;
            return response;
        }, operationName: nameof(Handle));
    }
}
