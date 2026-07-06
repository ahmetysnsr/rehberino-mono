using Bogus;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Rehberio.Application.Features.Customers.Commands.CreateCustomer;
using Rehberio.Application.Features.Organizers.Commands.CreateOrganizer;
using Rehberio.Application.Features.Tours.Commands.CreateTour;
using Rehberio.Application.Features.Comments.Commands.CreateComment;
using Rehberio.Application.Features.Reservations.Commands.CreateReservation;
using Rehberio.Application.Features.Wishlist.Commands.ToggleWishlist;
using Rehberio.Application.Repositories;
using Rehberio.Domain.Entities;
using Rehberio.Infrastructure.Repository;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Rehberio.Application.Services;

namespace Rehberio.API.Controllers;

#if DEBUG
[Route("api/[controller]")]
[ApiController]
public class SeedController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ILanguageRepository _languageRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ISmsService _smsService;

    public SeedController(IMediator mediator, ILanguageRepository languageRepository, IUnitOfWork unitOfWork, ISmsService smsService)
    {
        _mediator = mediator;
        _languageRepository = languageRepository;
        _unitOfWork = unitOfWork;
        _smsService = smsService;
    }

    // 1. CUSTOMER (MÜŞTERİ) ÜRETİMİ
    [HttpPost("customers/{count}")]
    public async Task<IActionResult> SeedCustomers(int count)
    {
        var faker = new Faker<CreateCustomerCommand>("tr")
            .CustomInstantiator(f => new CreateCustomerCommand(
                f.Name.FullName(),
                f.Internet.Email(),
                f.Phone.PhoneNumber("05#########"),
                "Sifre.123!",
                SendVerificationEmail: false
            ));

        foreach (var command in faker.Generate(count)) await _mediator.Send(command);
        return Ok($"{count} müşteri başarıyla eklendi.");
    }

    // 2. ORGANIZER (ORGANİZATÖR) ÜRETİMİ
    [HttpPost("organizers/{count}")]
    public async Task<IActionResult> SeedOrganizers(int count)
    {
        var allLanguages = await _languageRepository.GetAllLanguagesAsync();
        var languageIds = allLanguages.Select(l => l.Id).ToList();

        var faker = new Faker<CreateOrganizerCommand>("tr")
            .CustomInstantiator(f => {
                var pickCount = languageIds.Count > 0 ? f.Random.Int(1, languageIds.Count) : 0;
                var pickedLangs = pickCount > 0 ? f.PickRandom(languageIds, pickCount).ToList() : new List<Guid>();
                return new CreateOrganizerCommand(
                    f.Name.FullName(),
                    f.Internet.Email(),
                    f.Phone.PhoneNumber("05#########"),
                    "Sifre.123!",
                    f.Lorem.Paragraph(),
                    (OrganizerType)f.Random.Int(0, 1),
                    LanguageIds: pickedLangs,
                    SendVerificationEmail: false
                );
            });

        foreach (var command in faker.Generate(count)) await _mediator.Send(command);
        return Ok($"{count} organizatör (dilleriyle birlikte) başarıyla eklendi.");
    }

    // 3. TOUR (TUR) ÜRETİMİ
    [HttpPost("tours/{count}")]
    public async Task<IActionResult> SeedTours(int count, [FromQuery] Guid organizerId)
    {
        var tourImages = new[]
        {
            "https://images.unsplash.com/photo-1524230572899-a752b3835840",
            "https://images.unsplash.com/photo-1527838832700-5059252407fa",
            "https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96",
            "https://images.unsplash.com/photo-1469474968028-56623f02e42e",
            "https://images.unsplash.com/photo-1501785888041-af3ef285b470",
            "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1"
        };

        var faker = new Faker<CreateTourCommand>("tr")
            .CustomInstantiator(f => new CreateTourCommand(
                f.Address.City() + " " + f.Random.ListItem(new[] { "Macerası", "Kültür Turu", "Doğa Gezisi", "Saklı Cennetleri" }),
                f.Lorem.Paragraphs(2),
                f.Random.Decimal(500, 5000),
                f.Random.Int(10, 40),
                f.Address.City(),
                f.Date.Soon(30).ToUniversalTime(),
                f.Date.Soon(35).ToUniversalTime(),
                organizerId,
                (Category)f.Random.Int(0, 5),
                Language: f.Random.ListItem(new[] { "Türkçe", "İngilizce", "Almanca" }),
                MinAge: f.Random.Bool(0.3f) ? f.Random.Int(12, 18) : null,
                MeetingPoint: f.Address.StreetAddress(),
                IsInstantBooking: f.Random.Bool(),
                Currency: "TRY",
                ImageURLs: f.Make(3, () => f.Random.ListItem(tourImages)).ToList()
            ));

        foreach (var command in faker.Generate(count)) await _mediator.Send(command);
        return Ok($"{count} tur başarıyla eklendi.");
    }

    // 4. REVIEW (YORUM) ÜRETİMİ
    [HttpPost("reviews")]
    public async Task<IActionResult> SeedReviews([FromQuery] Guid tourId, [FromQuery] Guid customerId, [FromQuery] int count = 3)
    {
        var faker = new Faker<CreateCommentCommand>("tr")
            .CustomInstantiator(f => new CreateCommentCommand(
                tourId,
                f.Lorem.Sentence(),
                f.Random.Int(3, 5)
            ) { UserId = customerId });

        foreach (var command in faker.Generate(count)) await _mediator.Send(command);
        return Ok($"{count} yorum başarıyla eklendi.");
    }

    // 5. RESERVATION (REZERVASYON) ÜRETİMİ
    [HttpPost("reservations")]
    public async Task<IActionResult> SeedReservations([FromQuery] Guid tourId, [FromQuery] Guid customerId, [FromQuery] int count = 1)
    {
        var faker = new Faker<CreateReservationCommand>("tr")
            .CustomInstantiator(f => new CreateReservationCommand(
                tourId,
                f.Random.Int(1, 4)
            ) { CustomerId = customerId });

        foreach (var command in faker.Generate(count)) await _mediator.Send(command);
        return Ok($"{count} rezervasyon başarıyla eklendi.");
    }

    // 6. WISHLIST (FAVORİ) ÜRETİMİ
    [HttpPost("wishlists")]
    public async Task<IActionResult> SeedWishlists([FromQuery] Guid tourId, [FromQuery] Guid customerId)
    {
        await _mediator.Send(new ToggleWishlistCommand(customerId, tourId));
        return Ok($"Tur favorilere eklendi/çıkarıldı.");
    }

    // 7. LANGUAGE (DİL) ÜRETİMİ
    [HttpPost("languages")]
    public async Task<IActionResult> SeedLanguages()
    {
        if ((await _languageRepository.GetAllLanguagesAsync()).Any())
            return BadRequest("Diller zaten eklenmiş.");

        var langs = new List<Language>
        {
            Language.Create("Turkish", "Türkçe", "tr"),
            Language.Create("English", "English", "en"),
            Language.Create("German", "Deutsch", "de"),
            Language.Create("French", "Français", "fr"),
            Language.Create("Spanish", "Español", "es"),
            Language.Create("Russian", "Pусский", "ru")
        };

        foreach (var lang in langs)
        {
            await _languageRepository.AddAsync(lang);
        }
        await _unitOfWork.SaveChangesAsync();

        return Ok("Sistem dilleri başarıyla yüklendi.");
    }

    // 8. MASTER RESET & SEED ALL
    [HttpPost("reset-and-seed-all")]
    public async Task<IActionResult> ResetAndSeedAll()
    {
        // 1. Veritabanını tamamen sıfırla (DİKKAT: Tüm veriler silinir!)
        // Reflection yerine daha temiz bir yol: UnitOfWork'e bir metod ekleyebiliriz ama şimdilik context'i reflection ile alalım (hızlı çözüm)
        var context = (RehberioDbContext)_unitOfWork.GetType().GetField("_context", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance).GetValue(_unitOfWork);
        
        await context.Database.EnsureDeletedAsync();
        await context.Database.EnsureCreatedAsync();

        // 2. Dilleri Oluştur
        var langs = new List<Language>
        {
            Language.Create("Turkish", "Türkçe", "tr"),
            Language.Create("English", "English", "en"),
            Language.Create("German", "Deutsch", "de")
        };
        foreach (var l in langs) await _languageRepository.AddAsync(l);
        await _unitOfWork.SaveChangesAsync();
        var languageIds = langs.Select(l => l.Id).ToList();

        // 3. Organizatörleri Oluştur
        var organizerIds = new List<Guid>();
        var organizerFaker = new Faker<CreateOrganizerCommand>("tr")
            .CustomInstantiator(f => new CreateOrganizerCommand(
                f.Name.FullName(), f.Internet.Email(), f.Phone.PhoneNumber("05#########"),
                "Sifre.123!", f.Lorem.Paragraph(), (OrganizerType)f.Random.Int(0, 1),
                LanguageIds: f.PickRandom(languageIds, f.Random.Int(1, 2)).ToList(),
                SendVerificationEmail: false
            ));

        foreach (var cmd in organizerFaker.Generate(5))
        {
            var result = await _mediator.Send(cmd);
            organizerIds.Add(result.Id);
        }

        // 4. Müşterileri Oluştur
        var customerIds = new List<Guid>();
        var customerFaker = new Faker<CreateCustomerCommand>("tr")
            .CustomInstantiator(f => new CreateCustomerCommand(
                f.Name.FullName(), f.Internet.Email(), f.Phone.PhoneNumber("05#########"), "Sifre.123!", SendVerificationEmail: false
            ));
        foreach (var cmd in customerFaker.Generate(10))
        {
            var result = await _mediator.Send(cmd);
            customerIds.Add(result.Id);
        }

        // 5. Turları Oluştur
        var tourIds = new List<Guid>();
        var tourImages = new[] { 
            "https://images.unsplash.com/photo-1524230572899-a752b3835840", 
            "https://images.unsplash.com/photo-1527838832700-5059252407fa",
            "https://images.unsplash.com/photo-1506012787146-f92b2d7d6d96" 
        };

        foreach (var orgId in organizerIds)
        {
            var tourFaker = new Faker<CreateTourCommand>("tr")
                .CustomInstantiator(f => new CreateTourCommand(
                    f.Address.City() + " Macerası", f.Lorem.Paragraphs(2), f.Random.Decimal(1000, 5000),
                    f.Random.Int(10, 30), f.Address.City(), f.Date.Soon(30).ToUniversalTime(),
                    f.Date.Soon(40).ToUniversalTime(), orgId, (Category)f.Random.Int(0, 5),
                    Language: "Türkçe", ImageURLs: f.Make(2, () => f.Random.ListItem(tourImages)).ToList()
                ));

            foreach (var cmd in tourFaker.Generate(2))
            {
                tourIds.Add(await _mediator.Send(cmd));
            }
        }

        // 6. Yorumlar ve Rezervasyonlar
        var rnd = new Random();
        foreach (var tourId in tourIds)
        {
            // Her tur için benzersiz müşteri listesi oluştur (aynı kişinin iki kez rezervasyon yapmasını engellemek için)
            var shuffledCustomers = customerIds.OrderBy(x => rnd.Next()).ToList();
            int reviewCount = Math.Min(rnd.Next(2, 4), shuffledCustomers.Count);
            
            for (int i = 0; i < reviewCount; i++)
            {
                var custId = shuffledCustomers[i];
                await _mediator.Send(new CreateCommentCommand(tourId, "Harika bir geziydi!", rnd.Next(4, 6)) { UserId = custId });
                await _mediator.Send(new CreateReservationCommand(tourId, rnd.Next(1, 3)) { CustomerId = custId });
            }
        }

        return Ok("Veritabanı sıfırlandı ve 5 Rehber, 10 Müşteri, 10 Tur, Yorumlar ve Rezervasyonlar başarıyla oluşturuldu.");
    }

    // 9. TEST SMS
    [HttpPost("test-sms")]
    public async Task<IActionResult> TestSms([FromQuery] string to, [FromQuery] string message)
    {
        try
        {
            await _smsService.SendSms(message, to);
            return Ok($"SMS başarıyla {to} numarasına gönderildi.");
        }
        catch (Exception ex)
        {
            return BadRequest($"SMS gönderimi başarısız: {ex.Message}");
        }
    }
}
#endif