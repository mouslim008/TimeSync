using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyTimesheetPlatform.Contexts.Management.Migrations
{
    /// <inheritdoc />
    public partial class AddProfileImageColumn : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ProfileImage",
                schema: "identity",
                table: "Users",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ProfileImage",
                schema: "identity",
                table: "Users");
        }
    }
}
