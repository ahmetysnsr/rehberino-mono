using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rehberio.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class OrganizerDiscriminator : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TourCoOrganizers_Users_CoOrganizersId",
                table: "TourCoOrganizers");

            migrationBuilder.DropForeignKey(
                name: "FK_Tours_Users_MainOrganizerId",
                table: "Tours");

            migrationBuilder.DropForeignKey(
                name: "FK_Tours_Users_TourCompanyId",
                table: "Tours");

            migrationBuilder.DropForeignKey(
                name: "FK_Tours_Users_TourGuideId",
                table: "Tours");

            migrationBuilder.DropIndex(
                name: "IX_Tours_TourCompanyId",
                table: "Tours");

            migrationBuilder.DropIndex(
                name: "IX_Tours_TourGuideId",
                table: "Tours");

            migrationBuilder.DropColumn(
                name: "Bio",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "TourCompany_Bio",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "UserType",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "TourCompanyId",
                table: "Tours");

            migrationBuilder.DropColumn(
                name: "TourGuideId",
                table: "Tours");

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
                    Name = table.Column<string>(type: "text", nullable: false),
                    Email = table.Column<string>(type: "text", nullable: true),
                    PhoneNumber = table.Column<string>(type: "text", nullable: true),
                    ProfilePictureUrl = table.Column<string>(type: "text", nullable: true),
                    OfficalIDNumber = table.Column<string>(type: "text", nullable: true),
                    HashedPassword = table.Column<string>(type: "text", nullable: false),
                    Bio = table.Column<string>(type: "text", nullable: false),
                    OrganizerType = table.Column<string>(type: "character varying(13)", maxLength: 13, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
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

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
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
                name: "TourCompany_Bio",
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

            migrationBuilder.AddColumn<Guid>(
                name: "TourCompanyId",
                table: "Tours",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "TourGuideId",
                table: "Tours",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Tours_TourCompanyId",
                table: "Tours",
                column: "TourCompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_Tours_TourGuideId",
                table: "Tours",
                column: "TourGuideId");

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

            migrationBuilder.AddForeignKey(
                name: "FK_Tours_Users_TourCompanyId",
                table: "Tours",
                column: "TourCompanyId",
                principalTable: "Users",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Tours_Users_TourGuideId",
                table: "Tours",
                column: "TourGuideId",
                principalTable: "Users",
                principalColumn: "Id");
        }
    }
}
