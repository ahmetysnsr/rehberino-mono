using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Rehberio.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class RenameTypoProperties : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TourUserLikes_Tours_WhishlistId",
                table: "TourUserLikes");

            migrationBuilder.RenameColumn(
                name: "OfficalIDNumber",
                table: "Users",
                newName: "OfficialIDNumber");

            migrationBuilder.RenameColumn(
                name: "WhishlistId",
                table: "TourUserLikes",
                newName: "WishlistId");

            migrationBuilder.RenameIndex(
                name: "IX_TourUserLikes_WhishlistId",
                table: "TourUserLikes",
                newName: "IX_TourUserLikes_WishlistId");

            migrationBuilder.AddForeignKey(
                name: "FK_TourUserLikes_Tours_WishlistId",
                table: "TourUserLikes",
                column: "WishlistId",
                principalTable: "Tours",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TourUserLikes_Tours_WishlistId",
                table: "TourUserLikes");

            migrationBuilder.RenameColumn(
                name: "OfficialIDNumber",
                table: "Users",
                newName: "OfficalIDNumber");

            migrationBuilder.RenameColumn(
                name: "WishlistId",
                table: "TourUserLikes",
                newName: "WhishlistId");

            migrationBuilder.RenameIndex(
                name: "IX_TourUserLikes_WishlistId",
                table: "TourUserLikes",
                newName: "IX_TourUserLikes_WhishlistId");

            migrationBuilder.AddForeignKey(
                name: "FK_TourUserLikes_Tours_WhishlistId",
                table: "TourUserLikes",
                column: "WhishlistId",
                principalTable: "Tours",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
