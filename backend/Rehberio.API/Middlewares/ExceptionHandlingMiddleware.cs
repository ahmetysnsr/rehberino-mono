using Microsoft.EntityFrameworkCore;
using System.Net;
using System.Text.Json;

namespace Rehberio.API.Middlewares
{
    public class ExceptionHandlingMiddleware
    {
        private readonly RequestDelegate _next;

        public ExceptionHandlingMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext httpContext)
        {
            try
            {
                // İstek sorunsuzsa devam et
                await _next(httpContext);
            }
            catch (Exception ex)
            {
                // Hata fırlatılırsa burada yakala ve formatla
                await HandleExceptionAsync(httpContext, ex);
            }
        }

        private static Task HandleExceptionAsync(HttpContext context, Exception exception)
        {
            context.Response.ContentType = "application/json";

            int statusCode;
            string message;

            if (exception is UnauthorizedAccessException)
            {
                statusCode = (int)HttpStatusCode.Forbidden; // 403
                message = "Bu işlem için yetkiniz bulunmuyor.";
            }
            else if (exception is DbUpdateConcurrencyException || exception is Rehberio.Application.Exceptions.ConcurrencyConflictException)
            {
                statusCode = (int)HttpStatusCode.Conflict; // 409
                message = exception is Rehberio.Application.Exceptions.ConcurrencyConflictException
                    ? exception.Message
                    : "Güncelleme sırasında bir çakışma oluştu. Veri başka bir kullanıcı tarafından değiştirilmiş olabilir. Lütfen sayfayı yenileyip tekrar deneyin.";
            }
            else if (exception.Message.Contains("not found", StringComparison.OrdinalIgnoreCase) || exception is KeyNotFoundException)
            {
                statusCode = (int)HttpStatusCode.NotFound; // 404
                message = exception.Message;
            }
            else if (exception.GetType() == typeof(Exception) || exception is ArgumentException || exception is InvalidOperationException)
            {
                // Bizim fırlattığımız iş kuralı/doğrulama hataları
                statusCode = (int)HttpStatusCode.BadRequest; // 400
                message = exception.Message;
            }
            else
            {
                // Beklenmedik sistem hataları (NullReferenceException, DB hatası vb.)
                statusCode = (int)HttpStatusCode.InternalServerError; // 500
                message = "Bir sistem hatası oluştu. Lütfen daha sonra tekrar deneyin.";
            }

            context.Response.StatusCode = statusCode;

            var response = new
            {
                StatusCode = statusCode,
                Message = message
            };

            return context.Response.WriteAsync(JsonSerializer.Serialize(response));
        }
    }
}
