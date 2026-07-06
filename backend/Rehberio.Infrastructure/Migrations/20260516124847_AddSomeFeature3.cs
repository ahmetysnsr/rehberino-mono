using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rehberio.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddSomeFeature3 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Tours_Users_CustomerId",
                table: "Tours");

            migrationBuilder.DropForeignKey(
                name: "FK_TourUserLikes_Tours_Tour1Id",
                table: "TourUserLikes");

            migrationBuilder.DropPrimaryKey(
                name: "PK_TourUserLikes",
                table: "TourUserLikes");

            migrationBuilder.DropIndex(
                name: "IX_TourUserLikes_UsersLikesId",
                table: "TourUserLikes");

            migrationBuilder.DropIndex(
                name: "IX_Tours_CustomerId",
                table: "Tours");

            migrationBuilder.DropColumn(
                name: "Languages",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "CustomerId",
                table: "Tours");

            migrationBuilder.DropColumn(
                name: "RowVersion",
                table: "Tours");

            migrationBuilder.RenameColumn(
                name: "IsPhoneNumberConfirmed",
                table: "Users",
                newName: "IsPhoneVerified");

            migrationBuilder.RenameColumn(
                name: "IsEmailConfirmed",
                table: "Users",
                newName: "IsEmailVerified");

            migrationBuilder.RenameColumn(
                name: "Tour1Id",
                table: "TourUserLikes",
                newName: "WhishlistId");

            migrationBuilder.AddColumn<DateTime>(
                name: "EmailCodeExpiration",
                table: "Users",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "EmailVerificationCode",
                table: "Users",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "PhoneCodeExpiration",
                table: "Users",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PhoneVerificationCode",
                table: "Users",
                type: "text",
                nullable: true);

            migrationBuilder.AddPrimaryKey(
                name: "PK_TourUserLikes",
                table: "TourUserLikes",
                columns: new[] { "UsersLikesId", "WhishlistId" });

            migrationBuilder.CreateTable(
                name: "Languages",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "text", nullable: false),
                    NativeName = table.Column<string>(type: "text", nullable: false),
                    Code = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Languages", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "OrganizerLanguages",
                columns: table => new
                {
                    LanguagesId = table.Column<Guid>(type: "uuid", nullable: false),
                    OrganizersId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OrganizerLanguages", x => new { x.LanguagesId, x.OrganizersId });
                    table.ForeignKey(
                        name: "FK_OrganizerLanguages_Languages_LanguagesId",
                        column: x => x.LanguagesId,
                        principalTable: "Languages",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_OrganizerLanguages_Users_OrganizersId",
                        column: x => x.OrganizersId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_TourUserLikes_WhishlistId",
                table: "TourUserLikes",
                column: "WhishlistId");

            migrationBuilder.CreateIndex(
                name: "IX_OrganizerLanguages_OrganizersId",
                table: "OrganizerLanguages",
                column: "OrganizersId");

            migrationBuilder.AddForeignKey(
                name: "FK_TourUserLikes_Tours_WhishlistId",
                table: "TourUserLikes",
                column: "WhishlistId",
                principalTable: "Tours",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TourUserLikes_Tours_WhishlistId",
                table: "TourUserLikes");

            migrationBuilder.DropTable(
                name: "OrganizerLanguages");

            migrationBuilder.DropTable(
                name: "Languages");

            migrationBuilder.DropPrimaryKey(
                name: "PK_TourUserLikes",
                table: "TourUserLikes");

            migrationBuilder.DropIndex(
                name: "IX_TourUserLikes_WhishlistId",
                table: "TourUserLikes");

            migrationBuilder.DropColumn(
                name: "EmailCodeExpiration",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "EmailVerificationCode",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "PhoneCodeExpiration",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "PhoneVerificationCode",
                table: "Users");

            migrationBuilder.RenameColumn(
                name: "IsPhoneVerified",
                table: "Users",
                newName: "IsPhoneNumberConfirmed");

            migrationBuilder.RenameColumn(
                name: "IsEmailVerified",
                table: "Users",
                newName: "IsEmailConfirmed");

            migrationBuilder.RenameColumn(
                name: "WhishlistId",
                table: "TourUserLikes",
                newName: "Tour1Id");

            migrationBuilder.AddColumn<List<string>>(
                name: "Languages",
                table: "Users",
                type: "text[]",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "CustomerId",
                table: "Tours",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<byte[]>(
                name: "RowVersion",
                table: "Tours",
                type: "bytea",
                rowVersion: true,
                nullable: false,
                defaultValue: new byte[0]);

            migrationBuilder.AddPrimaryKey(
                name: "PK_TourUserLikes",
                table: "TourUserLikes",
                columns: new[] { "Tour1Id", "UsersLikesId" });

            migrationBuilder.CreateIndex(
                name: "IX_TourUserLikes_UsersLikesId",
                table: "TourUserLikes",
                column: "UsersLikesId");

            migrationBuilder.CreateIndex(
                name: "IX_Tours_CustomerId",
                table: "Tours",
                column: "CustomerId");

            migrationBuilder.AddForeignKey(
                name: "FK_Tours_Users_CustomerId",
                table: "Tours",
                column: "CustomerId",
                principalTable: "Users",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_TourUserLikes_Tours_Tour1Id",
                table: "TourUserLikes",
                column: "Tour1Id",
                principalTable: "Tours",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
