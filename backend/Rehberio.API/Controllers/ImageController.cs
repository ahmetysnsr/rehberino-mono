using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Rehberio.Application.Services;

namespace Rehberio.API.Controllers
{
    [Route("api/images")]
    [ApiController]
    public class ImageController : ControllerBase
    {
        private readonly IImageService _imageService;

        public ImageController(IImageService imageService)
        {
            _imageService = imageService;
        }

        [HttpGet("presigned-url")]
        [Authorize]
        public IActionResult GetPresignedUrl([FromQuery] string fileName, [FromQuery] string contentType)
        {
            if (string.IsNullOrWhiteSpace(fileName))
                return BadRequest("Dosya adı boş olamaz.");

            if (string.IsNullOrWhiteSpace(contentType))
                return BadRequest("İçerik türü (contentType) boş olamaz.");

            // Sadece resim dosyalarına izin ver
            var allowedContentTypes = new[] { "image/jpeg", "image/png", "image/webp", "image/gif" };
            if (!allowedContentTypes.Contains(contentType.ToLower()))
            {
                return BadRequest("Sadece resim dosyaları (.jpg, .png, .webp, .gif) yüklenebilir.");
            }

            var uploadUrl = _imageService.GeneratePresignedUrl(fileName, out string finalUrl);

            return Ok(new { UploadUrl = uploadUrl, FinalUrl = finalUrl });
        }
    }
}
