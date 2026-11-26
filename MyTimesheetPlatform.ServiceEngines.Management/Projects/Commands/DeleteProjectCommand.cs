using MediatR;
using Microsoft.EntityFrameworkCore;
using MyTimesheetPlatform.Common.Extensions;
using MyTimesheetPlatform.Common.Resources.Messages;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.ServiceEngines.Common;

namespace MyTimesheetPlatform.ServiceEngines.Management.Projects.Commands;

public class DeleteProjectCommand : BaseRequest<ActionResponse>
{
    public Guid ProjectId { get; set; }
}

public class DeleteProjectHandler : IRequestHandler<DeleteProjectCommand, ActionResponse>
{
    private readonly ApplicationContext context;

    public DeleteProjectHandler(ApplicationContext context)
    {
        this.context = context;
    }

    public async Task<ActionResponse> Handle(DeleteProjectCommand request, CancellationToken cancellationToken)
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

            var project = await context.Projects
                .FirstOrDefaultAsync(p => p.Id == request.ProjectId, cancellationToken);
            
            if (project == null)
            {
                response.IsSuccess = false;
                response.WarningMessage = "ProjectNotFound";
                return response;
            }

            var assignments = await context.Assignments.Where(a => a.ProjectId == project.Id).ToListAsync(cancellationToken);
            if (assignments.Any()) context.Assignments.RemoveRange(assignments);

            var tasks = await context.Tasks.Where(t => t.ProjectId == project.Id).ToListAsync(cancellationToken);
            if (tasks.Any()) context.Tasks.RemoveRange(tasks);

            context.Projects.Remove(project);
            await context.SaveChangesAsync(cancellationToken);

            response.Id = project.Id;
            response.IsSuccess = true;
            response.IsPopulated = true;
            response.InformationMessage = InformationMessages.OperationSucceeded;
            return response;
        }, operationName: nameof(Handle));
    }
}
