using MediatR;
using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Enumerations;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Queries;

public class GetTimesheetReportQuery : BaseRequest<ListResponse<TimesheetSummaryResponse>>
{
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
}

public class GetTimesheetReportHandler : IRequestHandler<GetTimesheetReportQuery, ListResponse<TimesheetSummaryResponse>>
{
    private readonly ApplicationContext context;

    public GetTimesheetReportHandler(ApplicationContext context)
    {
        this.context = context;
    }

    public async Task<ListResponse<TimesheetSummaryResponse>> Handle(GetTimesheetReportQuery request, CancellationToken cancellationToken)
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

            var items = await context.Timesheets
                .Include(t => t.User)
                .Include(t => t.Lines).ThenInclude(l => l.Task).ThenInclude(t => t.Project)
                .Where(t => t.Status == TimesheetStatus.Approved)
                .Where(t => t.StartDate >= request.StartDate && t.EndDate <= request.EndDate)
                .ToListAsync(cancellationToken);

            response.Items = items.Select(t => new TimesheetSummaryResponse
            {
                Id = t.Id,
                UserId = t.UserId,
                UserFullName = t.User == null ? string.Empty : $"{t.User.FirstName} {t.User.LastName}".Trim(),
                TimesheetDate = t.TimesheetDate,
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

