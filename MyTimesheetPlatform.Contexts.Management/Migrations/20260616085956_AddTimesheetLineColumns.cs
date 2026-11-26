using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyTimesheetPlatform.Contexts.Management.Migrations
{
    /// <inheritdoc />
    public partial class AddTimesheetLineColumns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "Break1Duration",
                schema: "management",
                table: "TimesheetLines",
                type: "decimal(18,2)",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "Break2Duration",
                schema: "management",
                table: "TimesheetLines",
                type: "decimal(18,2)",
                nullable: true);

            migrationBuilder.AddColumn<TimeSpan>(
                name: "EndTime",
                schema: "management",
                table: "TimesheetLines",
                type: "time",
                nullable: true);

            migrationBuilder.AddColumn<TimeSpan>(
                name: "StartTime",
                schema: "management",
                table: "TimesheetLines",
                type: "time",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Break1Duration",
                schema: "management",
                table: "TimesheetLines");

            migrationBuilder.DropColumn(
                name: "Break2Duration",
                schema: "management",
                table: "TimesheetLines");

            migrationBuilder.DropColumn(
                name: "EndTime",
                schema: "management",
                table: "TimesheetLines");

            migrationBuilder.DropColumn(
                name: "StartTime",
                schema: "management",
                table: "TimesheetLines");
        }
    }
}
