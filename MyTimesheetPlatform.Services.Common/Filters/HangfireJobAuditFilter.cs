using Hangfire.States;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using MyTimesheetPlatform.Contexts.Management.Application;
using MyTimesheetPlatform.Domains.Management.Entities;

namespace MyTimesheetPlatform.Services.Common.Filters;

/// <summary>
/// Filtre global Hangfire pour l'audit automatique.
/// Capture les échecs et les succès de TOUS les jobs du système.
/// </summary>
public class HangfireJobAuditFilter(IServiceProvider serviceProvider) : IElectStateFilter, IApplyStateFilter
{
    private readonly ILogger<HangfireJobAuditFilter> _logger = serviceProvider.GetRequiredService<ILogger<HangfireJobAuditFilter>>();

    /// <summary>
    /// Appelé lorsqu'un job change d'état (ex: de 'Processing' vers 'Failed' ou 'Succeeded').
    /// </summary>
    public void OnStateElection(ElectStateContext context)
    {
        // On ne fait rien lors de l'élection pour l'audit simple, 
        // Hangfire choisira le prochain état (généralement Succeeded ou Failed).
    }

    /// <summary>
    /// Appelé une fois que l'état est appliqué.
    /// </summary>
    public void OnStateApplied(ApplyStateContext context, Hangfire.Storage.IWriteOnlyTransaction transaction)
    {
        var jobName = context.BackgroundJob.Job.Method.Name;

        // On ne loggue que les échecs globaux ici pour éviter les doublons avec RunWithAuditAsync
        // Mais si le job n'a PAS d'audit manuel, on veut capturer l'erreur.
        if (context.NewState is FailedState failedState)
        {
            _logger.LogError("Hangfire Job '{JobName}' failed: {Error}", jobName, failedState.Exception.Message);

            try
            {
                using var scope = serviceProvider.CreateScope();
                var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationContext>();

                // Création d'une entrée d'audit auto pour l'échec
                var audit = JobExecution.Create(jobName);
                audit.Fail($"[GlobalFilter] {failedState.Exception.Message}");

                dbContext.JobExecutions.Add(audit);
                dbContext.SaveChanges();
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Could not write Global Audit Log for job failure {JobName}", jobName);
            }
        }
    }

    public void OnStateUnapplied(ApplyStateContext context, Hangfire.Storage.IWriteOnlyTransaction transaction)
    {
        // Optionnel
    }
}
