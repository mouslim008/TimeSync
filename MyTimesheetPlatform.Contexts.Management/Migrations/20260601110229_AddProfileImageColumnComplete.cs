using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyTimesheetPlatform.Contexts.Management.Migrations
{
    /// <inheritdoc />
    public partial class AddProfileImageColumnComplete : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Validations_TimesheetId",
                schema: "management",
                table: "Validations");

            migrationBuilder.AddColumn<DateTime>(
                name: "TimesheetDate",
                schema: "management",
                table: "Timesheets",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.CreateIndex(
                name: "IX_Validations_TimesheetId_ValidationLevel",
                schema: "management",
                table: "Validations",
                columns: new[] { "TimesheetId", "ValidationLevel" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Validations_TimesheetId_ValidationLevel",
                schema: "management",
                table: "Validations");

            migrationBuilder.DropColumn(
                name: "TimesheetDate",
                schema: "management",
                table: "Timesheets");

            migrationBuilder.CreateIndex(
                name: "IX_Validations_TimesheetId",
                schema: "management",
                table: "Validations",
                column: "TimesheetId",
                unique: true);
        }
    }
}
