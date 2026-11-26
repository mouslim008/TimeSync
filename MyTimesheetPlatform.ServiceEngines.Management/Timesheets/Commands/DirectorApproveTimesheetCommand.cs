using MediatR;
using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Common;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Entities;
using MyTimesheetPlatform.Domains.Management.Enumerations;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Timesheets.Commands;

public class DirectorApproveTimesheetCommand : BaseRequest<ActionResponse>
{
    public Guid TimesheetId { get; set; }
    public string? Comment { get; set; }
}

public class DirectorApproveTimesheetHandler : IRequestHandler<DirectorApproveTimesheetCommand, ActionResponse>
{
    private readonly ApplicationContext context;
    private readonly ICurrentUserService currentUserService;

    public DirectorApproveTimesheetHandler(ApplicationContext context, ICurrentUserService currentUserService)
    {
        this.context = context;
        this.currentUserService = currentUserService;
    }

    public async Task<ActionResponse> Handle(DirectorApproveTimesheetCommand request, CancellationToken cancellationToken)
    {
        return await ExecutionHelper.Proceed(async () =>
        {
            var response = new ActionResponse();

            if (request.IsNull())
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.RequestRequired;
                return response;
            }

            if (currentUserService.UserId.IsNullOrWhiteSpace() || !Guid.TryParse(currentUserService.UserId, out var validatorId))
            {
                response.IsSuccess = false;
                response.WarningMessage = WarningMessages.InvalidCallerId;
                return response;
            }

            var timesheet = await context.Timesheets.FirstOrDefaultAsync(t => t.Id == request.TimesheetId, cancellationToken);
            if (timesheet == null)
            {
                response.IsSuccess = false;
                response.WarningMessage = "TimesheetNotFound";
                return response;
            }

            if (timesheet.Status != TimesheetStatus.Submitted)
            {
                response.IsSuccess = false;
                response.WarningMessage = "InvalidTimesheetStatus";
                return response;
            }

            var managerApproved = await context.Validations.AnyAsync(v =>
                v.TimesheetId == request.TimesheetId &&
                v.ValidationLevel == 1 &&
                v.Status == ValidationStatus.Approved, cancellationToken);

            if (!managerApproved)
            {
                response.IsSuccess = false;
                response.WarningMessage = "ManagerApprovalMissing";
                return response;
            }

            var alreadyValidated = await context.Validations.AnyAsync(v =>
                v.TimesheetId == request.TimesheetId && v.ValidationLevel == 2, cancellationToken);

            if (alreadyValidated)
            {
                response.IsSuccess = false;
                response.WarningMessage = "AlreadyValidated";
                return response;
            }

            var validation = new Validation
            {
                TimesheetId = request.TimesheetId,
                ValidatorId = validatorId,
                Status = ValidationStatus.Approved,
                Comment = request.Comment,
                ValidationDate = DateTime.UtcNow,
                ValidationLevel = 2,
                Order = 1,
                IsDeleted = false
            };

            context.Validations.Add(validation);
            timesheet.Status = TimesheetStatus.Approved;
            context.Timesheets.Update(timesheet);
            await context.SaveChangesAsync(cancellationToken);

            response.Id = timesheet.Id;
            response.IsSuccess = true;
            response.IsPopulated = true;
            response.InformationMessage = InformationMessages.OperationSucceeded;
            return response;
        }, operationName: nameof(Handle));
    }
}

