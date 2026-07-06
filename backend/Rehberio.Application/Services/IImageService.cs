
namespace Rehberio.Application.Services
{
    public interface IImageService
    {
        string GeneratePresignedUrl(string fileName, out string finalImageUrl);
    }
}
