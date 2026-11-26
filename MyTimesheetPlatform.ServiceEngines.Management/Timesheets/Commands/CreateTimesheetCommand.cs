using MediatR;
using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Common;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Enumerations;
using MyTimesheetPlatform.ServiceEngines.Common;
using MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Responses;

namespace MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Commands;

public class CreateTimesheetCommand : BaseRequest<TimesheetSummaryResponse>
{
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string? PeriodRef { get; set; }
    public string? Comment { get; set; }
}

public class CreateTimesheetHandler : IRequestHandler<CreateTimesheetCommand, TimesheetSummaryResponse>
{
    private readonly ApplicationContext context;
    private readonly ICurrentUserService currentUserService;

    public CreateTimesheetHandler(ApplicationContext context, ICurrentUserService currentUserService)
    {
        this.context = context;
        this.currentUserService = currentUserService;
    }

    public async Task<TimesheetSummaryResponse> Handle(CreateTimesheetCommand request, CancellationToken cancellationToken)
    {
        return await ExecutionHelper.Proceed(async () =>
        {
            var response = new TimesheetSummaryResponse();

            if (request.IsNull())
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.RequestRequired;
                return response;
            }

            if (currentUserService.UserId.IsNullOrWhiteSpace() || !Guid.TryParse(currentUserService.UserId, out var userId))
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.InvalidCallerId;
                return response;
            }

            var timesheet = new Timesheet
            {
                UserId = userId,
                TimesheetDate = request.StartDate.Date,
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                Status = TimesheetStatus.Draft,
                TotalHours = 0,
                PeriodRef = request.PeriodRef,
                Comment = request.Comment,
                IsDeleted = false
            };

            await context.Timesheets.AddAsync(timesheet, cancellationToken);
            await context.SaveChangesAsync(cancellationToken);

            var user = await context.Users.FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);

            response.Id = timesheet.Id;
            response.UserId = timesheet.UserId;
            response.UserFullName = user == null ? string.Empty : $"{user.FirstName} {user.LastName}".Trim();
            response.TimesheetDate = timesheet.TimesheetDate;
            response.StartDate = timesheet.StartDate;
            response.EndDate = timesheet.EndDate;
            response.TotalHours = timesheet.TotalHours;
            response.Status = timesheet.Status;
            response.IsPopulated = true;
            response.InformationMessage = InformationMessages.OperationSucceeded;
            return response;
        }, operationName: nameof(Handle));
    }
}

