using Microsoft.EntityFrameworkCore;
using Rehberio.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace Rehberio.Infrastructure.Repository
{
    public class RehberioDbContext : DbContext
    {
        public RehberioDbContext(DbContextOptions<RehberioDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<Tour> Tours { get; set; }
        public DbSet<Reservation> Reservations { get; set; }

        // 1. Comment Tablosunu Ekledik
        public DbSet<Comment> Comments { get; set; }
        public DbSet<Language> Languages { get; set; }
        public DbSet<Notification> Notifications { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // --- USER CONFIGURATIONS ---
            modelBuilder.Entity<User>()
                .HasDiscriminator<string>("UserType")
                .HasValue<Customer>("Customer")
                .HasValue<Organizer>("Organizer")
                .HasValue<TourGuide>("TourGuide")
                .HasValue<TourCompany>("TourCompany");

            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique()
                .HasFilter("\"Email\" IS NOT NULL");

            modelBuilder.Entity<User>()
                .HasIndex(u => u.PhoneNumber)
                .IsUnique()
                .HasFilter("\"PhoneNumber\" IS NOT NULL");

            // --- TOUR CONFIGURATIONS ---
            modelBuilder.Entity<Tour>()
                .HasOne(t => t.MainOrganizer)
                .WithMany(o => o.Tours)
                .HasForeignKey(t => t.MainOrganizerId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Tour>()
                .HasMany(t => t.CoOrganizers)
                .WithMany()
                .UsingEntity(j => j.ToTable("TourCoOrganizers"));

            // Favori sistemi — Kullanıcı <-> Tur çoka çok ilişkisi
            modelBuilder.Entity<Customer>()
                .HasMany(c => c.Wishlist)
                .WithMany(t => t.UsersLikes)
                .UsingEntity(j => j.ToTable("TourUserLikes"));

            modelBuilder.Entity<Tour>()
                .Property(t => t.Price)
                .HasColumnType("numeric(18,2)");

            modelBuilder.Entity<Tour>()
                .Property(t => t.DiscountedPrice)
                .HasColumnType("numeric(18,2)");

            modelBuilder.Entity<Tour>()
                .Property(t => t.Currency)
                .HasMaxLength(3)
                .HasDefaultValue("TRY");

            modelBuilder.Entity<Tour>()
                .Property(t => t.Version)
                .IsRowVersion();

            // --- RESERVATION CONFIGURATIONS ---
            modelBuilder.Entity<Reservation>()
                .HasOne(r => r.Customer)
                .WithMany()
                .HasForeignKey(r => r.CustomerId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Reservation>()
                .HasOne(r => r.Tour)
                .WithMany(t => t.Reservations)
                .HasForeignKey(r => r.TourId)
                .OnDelete(DeleteBehavior.Restrict);

            // --- COMMENT CONFIGURATIONS ---
            modelBuilder.Entity<Comment>()
                .HasOne(c => c.TourEntity)
                .WithMany(t => t.Comments)
                .HasForeignKey(c => c.TourId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Comment>()
                .HasOne(c => c.UserEntity)
                .WithMany()
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            // --- LANGUAGE CONFIGURATIONS ---
            modelBuilder.Entity<Organizer>()
                .HasMany(o => o.Languages)
                .WithMany(l => l.Organizers)
                .UsingEntity(j => j.ToTable("OrganizerLanguages"));

            // --- IGNORES & KEYS ---
            modelBuilder.Entity<Customer>().Ignore(c => c.ActiveReservations);
            modelBuilder.Entity<Customer>().Ignore(c => c.PastReservations);

            modelBuilder.Entity<User>().HasKey(u => u.Id);
            modelBuilder.Entity<Tour>().HasKey(t => t.Id);
            modelBuilder.Entity<Reservation>().HasKey(r => r.Id);
            modelBuilder.Entity<Comment>().HasKey(c => c.Id);
            modelBuilder.Entity<Language>().HasKey(l => l.Id);
            modelBuilder.Entity<Notification>().HasKey(n => n.Id);

            // --- NOTIFICATION CONFIGURATIONS ---
            modelBuilder.Entity<Notification>()
                .HasOne(n => n.To)
                .WithMany()
                .HasForeignKey(n => n.ToId)
                .OnDelete(DeleteBehavior.Cascade);

            // Centralized Global Query Filter for Soft Delete
            foreach (var entityType in modelBuilder.Model.GetEntityTypes())
            {
                // Only apply to the root of the inheritance hierarchy
                if (entityType.BaseType == null && typeof(BaseEntity).IsAssignableFrom(entityType.ClrType))
                {
                    var parameter = System.Linq.Expressions.Expression.Parameter(entityType.ClrType, "e");
                    var isDeletedProperty = System.Linq.Expressions.Expression.Property(parameter, nameof(BaseEntity.IsDeleted));
                    var compareExpression = System.Linq.Expressions.Expression.Equal(isDeletedProperty, System.Linq.Expressions.Expression.Constant(false));
                    var lambda = System.Linq.Expressions.Expression.Lambda(compareExpression, parameter);

                    modelBuilder.Entity(entityType.ClrType).HasQueryFilter(lambda);
                }
            }
        }

        public override int SaveChanges()
        {
            ApplySoftDelete();
            return base.SaveChanges();
        }

        public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            ApplySoftDelete();
            return base.SaveChangesAsync(cancellationToken);
        }

        private void ApplySoftDelete()
        {
            var entries = ChangeTracker.Entries<BaseEntity>();
            foreach (var entry in entries)
            {
                if (entry.State == EntityState.Deleted)
                {
                    entry.State = EntityState.Modified;
                    entry.Entity.IsDeleted = true;
                    entry.Entity.UpdatedDate = DateTime.UtcNow;
                }
                else if (entry.State == EntityState.Modified)
                {
                    entry.Entity.UpdatedDate = DateTime.UtcNow;
                }
                else if (entry.State == EntityState.Added)
                {
                    entry.Entity.CreatedDate = DateTime.UtcNow;
                }
            }
        }
    }
}