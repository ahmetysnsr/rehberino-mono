using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rehberio.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ApplyDomainChanges : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "Capacity",
                table: "Tours",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "Currency",
                table: "Tours",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<bool>(
                name: "IsActive",
                table: "Tours",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<double>(
                name: "Price",
                table: "Tours",
                type: "double precision",
                nullable: false,
                defaultValue: 0.0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Capacity",
                table: "Tours");

            migrationBuilder.DropColumn(
                name: "Currency",
                table: "Tours");

            migrationBuilder.DropColumn(
                name: "IsActive",
                table: "Tours");

            migrationBuilder.DropColumn(
                name: "Price",
                table: "Tours");
        }
    }
}
