
using Amazon;
using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.Extensions.Configuration;
using Rehberio.Application.Services;

public class ImageService : IImageService
{
    private readonly IAmazonS3 _s3Client;
    private readonly string _bucketName;
    private readonly string _region;

    public ImageService(IAmazonS3 s3Client, IConfiguration configuration)
    {
        _s3Client = s3Client;
        _bucketName = configuration["AWS:BucketName"] ?? "rehberino";
        _region = configuration["AWS:Region"] ?? "eu-north-1";
    }
    public string GeneratePresignedUrl(string fileName, out string finalImageUrl)
    {
        var uniqueFileName = $"tours/{Guid.NewGuid()}-{fileName.Replace(" ", "-")}";

        var request = new GetPreSignedUrlRequest
        {
            BucketName = _bucketName,
            Key = uniqueFileName,
            Verb = HttpVerb.PUT,
            Expires = DateTime.UtcNow.AddMinutes(15) // Bilet 15 dk geçerli
        };

        string presignedUrl = _s3Client.GetPreSignedURL(request);
        finalImageUrl = $"https://{_bucketName}.s3.{_region}.amazonaws.com/{uniqueFileName}";

        return presignedUrl;
    }
}