using MediatR;
using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Enumerations;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Queries;

public class GetValidatedTimesheetsQuery : BaseRequest<ListResponse<TimesheetSummaryResponse>>
{
}

public class GetValidatedTimesheetsHandler : IRequestHandler<GetValidatedTimesheetsQuery, ListResponse<TimesheetSummaryResponse>>
{
    private readonly ApplicationContext context;

    public GetValidatedTimesheetsHandler(ApplicationContext context)
    {
        this.context = context;
    }

    public async Task<ListResponse<TimesheetSummaryResponse>> Handle(GetValidatedTimesheetsQuery request, CancellationToken cancellationToken)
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

            var managerApprovedIds = await context.Validations
                .Where(v => v.ValidationLevel == 1 && v.Status == ValidationStatus.Approved && !v.IsDeleted)
                .Select(v => v.TimesheetId)
                .Distinct()
                .ToListAsync(cancellationToken);

            var validated = await context.Timesheets
                .Include(t => t.User)
                .Where(t => managerApprovedIds.Contains(t.Id) && t.Status == TimesheetStatus.Approved)
                .ToListAsync(cancellationToken);

            response.Items = validated.Select(t => new TimesheetSummaryResponse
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

            response.TotalCount = response.Items.Count;
            response.IsPopulated = true;
            response.InformationMessage = InformationMessages.OperationSucceeded;
            return response;
        }, operationName: nameof(Handle));
    }
}

