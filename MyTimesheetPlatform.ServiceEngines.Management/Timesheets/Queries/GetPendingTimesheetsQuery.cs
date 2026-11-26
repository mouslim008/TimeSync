using MediatR;
using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Common;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Enumerations;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Queries;

public class GetPendingTimesheetsQuery : BaseRequest<ListResponse<TimesheetSummaryResponse>>
{
}

public class GetPendingTimesheetsHandler : IRequestHandler<GetPendingTimesheetsQuery, ListResponse<TimesheetSummaryResponse>>
{
    private readonly ApplicationContext context;
    private readonly ICurrentUserService currentUserService;

    public GetPendingTimesheetsHandler(ApplicationContext context, ICurrentUserService currentUserService)
    {
        this.context = context;
        this.currentUserService = currentUserService;
    }

    public async Task<ListResponse<TimesheetSummaryResponse>> Handle(GetPendingTimesheetsQuery request, CancellationToken cancellationToken)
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

            if (currentUserService.UserId.IsNullOrWhiteSpace() || !Guid.TryParse(currentUserService.UserId, out var managerId))
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.InvalidCallerId;
                return response;
            }

            var managerValidatedIds = await context.Validations
                .Where(v => v.ValidationLevel == 1 && !v.IsDeleted)
                .Select(v => v.TimesheetId)
                .Distinct()
                .ToListAsync(cancellationToken);

            var pending = await context.Timesheets
                .Include(t => t.User)
                .Where(t => t.Status == TimesheetStatus.Submitted)
                .Where(t => !managerValidatedIds.Contains(t.Id))
                .ToListAsync(cancellationToken);

            var items = pending.Select(t => new TimesheetSummaryResponse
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
                IsPopulated = true
            }).ToList();

            response.Items = items;
            response.TotalCount = items.Count;
            response.IsPopulated = true;
            response.InformationMessage = InformationMessages.OperationSucceeded;
            return response;
        }, operationName: nameof(Handle));
    }
}

