using MediatR;
using Microsoft.AspNetCore.Mvc;
using Rehberio.Application.Features.Auth.Commands.Login;
using Rehberio.Application.Features.Auth.Commands.RequestVerificationCode;
using Rehberio.Application.Features.Auth.Commands.VerifyEmail;
using Rehberio.Application.Features.Auth.Commands.ForgotPasswordRequest;
using Rehberio.Application.Features.Auth.Commands.ResetPassword;
using Rehberio.Application.Exceptions;
using System.Threading.Tasks;

namespace Rehberio.API.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly IMediator _mediator;

        public AuthController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            try
            {
                var token = await _mediator.Send(new LoginCommand(request.EmailOrPhone, request.Password));
                return Ok(new { token });
            }
            catch (InvalidCredentialsException ex)
            {
                return BadRequest(new { StatusCode = 400, Message = ex.Message });
            }
        }

        [HttpPost("email-verify-request")]
        public async Task<IActionResult> VerifyRequestEmail([FromBody] VerifyRequestEmailDto request)
        {
            try
            {
                await _mediator.Send(new RequestVerificationCodeCommand(request.Email));
                return Ok();
            }
            catch (System.Collections.Generic.KeyNotFoundException ex)
            {
                return NotFound(new { StatusCode = 404, Message = ex.Message });
            }
        }

        [HttpPost("email-verify")]
        public async Task<IActionResult> VerifyEmail([FromBody] VerifyEmailDto request)
        {
            try
            {
                var token = await _mediator.Send(new VerifyEmailCommand(request.Email, request.Code));
                return Ok(new { token });
            }
            catch (System.InvalidOperationException ex)
            {
                return BadRequest(new { StatusCode = 400, Message = ex.Message });
            }
            catch (System.Collections.Generic.KeyNotFoundException ex)
            {
                return NotFound(new { StatusCode = 404, Message = ex.Message });
            }
        }

        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto request)
        {
            try
            {
                await _mediator.Send(new ForgotPasswordRequestCommand(request.Email));
                return Ok();
            }
            catch (System.Collections.Generic.KeyNotFoundException ex)
            {
                return NotFound(new { StatusCode = 404, Message = ex.Message });
            }
        }

        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto request)
        {
            try
            {
                await _mediator.Send(new ResetPasswordCommand(request.Email, request.Code, request.NewPassword));
                return Ok();
            }
            catch (System.InvalidOperationException ex)
            {
                return BadRequest(new { StatusCode = 400, Message = ex.Message });
            }
            catch (System.Collections.Generic.KeyNotFoundException ex)
            {
                return NotFound(new { StatusCode = 404, Message = ex.Message });
            }
        }

        public record VerifyEmailDto(string Email, string Code);
        public record VerifyRequestEmailDto(string Email);
        public record LoginRequest(string EmailOrPhone, string Password);
        public record ForgotPasswordDto(string Email);
        public record ResetPasswordDto(string Email, string Code, string NewPassword);
    }
}
