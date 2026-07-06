using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Rehberio.API.Middlewares;
using Rehberio.Application;
using Rehberio.Application.Models;
using Rehberio.Application.Repositories;
using Rehberio.Application.Services;
using Rehberio.Infrastructure.Repository;
using Rehberio.Infrastructure.Services;
using Rehberio.Infrastructure.SignalR;
using System.Text;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHealthChecks();


// Entity Framework Core - PostgreSQL Configuration
builder.Services.AddDbContext<RehberioDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));


builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options => {
        var jwtSettings = builder.Configuration.GetSection("JwtSettings");
        var secretKey = jwtSettings["SecretKey"];
        if (string.IsNullOrEmpty(secretKey))
        {
            secretKey = "Rehberio.Super.Gizli.Development.Key.En.Az.32.Karakter.Olmali!";
        }
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings["Issuer"],
            ValidAudience = jwtSettings["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey))
        };

        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["access_token"];

                // If the request is for the notification hub
                var path = context.HttpContext.Request.Path;
                if (!string.IsNullOrEmpty(accessToken) &&
                    path.StartsWithSegments("/hubs/notification"))
                {
                    // Read the token out of the query string
                    context.Token = accessToken;
                }
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // Sonsuz döngüleri algıla ve döngüye giren kısmı yoksay (null dön)
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    });


builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
builder.Services.AddScoped<ITourRepository, TourRepository>();
builder.Services.AddScoped<ICustomerRepository, CustomerRepository>();
builder.Services.AddScoped<IOrganizerRepository, OrganizerRepository>();
builder.Services.AddScoped<IReservationRepository, ReservationRepository>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<ICommentRepository, CommentRepository>();
builder.Services.AddScoped<ILanguageRepository, LanguageRepository>();
builder.Services.AddScoped<INotificationRepository, NotificationRepository>();
builder.Services.AddScoped<IPasswordHasher, Rehberio.Infrastructure.BCryptPasswordHasher>();
builder.Services.AddScoped<IJwtProvider, Rehberio.Infrastructure.Security.JwtProvider>();

builder.Services.AddSingleton<Amazon.S3.IAmazonS3>(sp => {
    var config = sp.GetRequiredService<IConfiguration>();
    var accessKey = config["AWS:AccessKey"];
    var secretKey = config["AWS:SecretKey"];
    var region = config["AWS:Region"] ?? "eu-north-1";
    var awsCredentials = new Amazon.Runtime.BasicAWSCredentials(accessKey, secretKey);
    return new Amazon.S3.AmazonS3Client(awsCredentials, Amazon.RegionEndpoint.GetBySystemName(region));
});
builder.Services.AddScoped<IImageService, ImageService>();
builder.Services.Configure<EmailSettings>(builder.Configuration.GetSection("EmailSettings"));
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddSingleton<ISmsService, SmsService>();
builder.Services.AddScoped<INotificationService, NotificationService>();

builder.Services.AddCors(options => {
    options.AddPolicy("AllowFrontend",
        policy => policy.WithOrigins(
                            "http://localhost:5173",
                            "https://rehberino.com",
                            "https://www.rehberino.com"
                        )
                        .AllowAnyMethod()
                        .AllowAnyHeader()
                        .AllowCredentials());
});

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("VerifiedOnly", policy =>
        policy.RequireAssertion(context =>
            context.User.HasClaim(c =>
                (c.Type == "is_email_verified" && c.Value.ToLower() == "true") ||
                (c.Type == "is_phone_verified" && c.Value.ToLower() == "true")
            )
        )
    );
});

builder.Services.AddSignalR();
builder.Services.AddApplicationRegistration();

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}


app.UseMiddleware<ExceptionHandlingMiddleware>();

// app.UseHttpsRedirection(); // Yerel geliştirmede yönlendirme CORS hatasına sebep olabiliyor
app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHealthChecks("/health");
app.MapHub<NotificationHub>("/hubs/notification");

// Seed default languages on startup if table is empty
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<Rehberio.Infrastructure.Repository.RehberioDbContext>();
        context.Database.Migrate();

        if (!context.Languages.Any())
        {
            var defaultLanguages = new List<Rehberio.Domain.Entities.Language>
            {
                Rehberio.Domain.Entities.Language.Create("Turkish", "Türkçe", "tr"),
                Rehberio.Domain.Entities.Language.Create("English", "English", "en"),
                Rehberio.Domain.Entities.Language.Create("German", "Deutsch", "de"),
                Rehberio.Domain.Entities.Language.Create("French", "Français", "fr"),
                Rehberio.Domain.Entities.Language.Create("Spanish", "Español", "es"),
                Rehberio.Domain.Entities.Language.Create("Russian", "Pусский", "ru")
            };
            context.Languages.AddRange(defaultLanguages);
            context.SaveChanges();
        }
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred seeding the database.");
    }
}

app.Run();
