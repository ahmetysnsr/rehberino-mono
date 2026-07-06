using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rehberio.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class RevertOrganizerTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TourCoOrganizers_Organizers_CoOrganizersId",
                table: "TourCoOrganizers");

            migrationBuilder.DropForeignKey(
                name: "FK_Tours_Organizers_MainOrganizerId",
                table: "Tours");

            migrationBuilder.DropTable(
                name: "Organizers");

            migrationBuilder.DropColumn(
                name: "Discriminator",
                table: "Users");

            migrationBuilder.AddColumn<string>(
                name: "Bio",
                table: "Users",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "UserType",
                table: "Users",
                type: "character varying(13)",
                maxLength: 13,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddForeignKey(
                name: "FK_TourCoOrganizers_Users_CoOrganizersId",
                table: "TourCoOrganizers",
                column: "CoOrganizersId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Tours_Users_MainOrganizerId",
                table: "Tours",
                column: "MainOrganizerId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TourCoOrganizers_Users_CoOrganizersId",
                table: "TourCoOrganizers");

            migrationBuilder.DropForeignKey(
                name: "FK_Tours_Users_MainOrganizerId",
                table: "Tours");

            migrationBuilder.DropColumn(
                name: "Bio",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "UserType",
                table: "Users");

            migrationBuilder.AddColumn<string>(
                name: "Discriminator",
                table: "Users",
                type: "character varying(8)",
                maxLength: 8,
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateTable(
                name: "Organizers",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Bio = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Email = table.Column<string>(type: "text", nullable: true),
                    HashedPassword = table.Column<string>(type: "text", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    OfficalIDNumber = table.Column<string>(type: "text", nullable: true),
                    OrganizerType = table.Column<string>(type: "character varying(13)", maxLength: 13, nullable: false),
                    PhoneNumber = table.Column<string>(type: "text", nullable: true),
                    ProfilePictureUrl = table.Column<string>(type: "text", nullable: true),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Organizers", x => x.Id);
                });

            migrationBuilder.AddForeignKey(
                name: "FK_TourCoOrganizers_Organizers_CoOrganizersId",
                table: "TourCoOrganizers",
                column: "CoOrganizersId",
                principalTable: "Organizers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Tours_Organizers_MainOrganizerId",
                table: "Tours",
                column: "MainOrganizerId",
                principalTable: "Organizers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
