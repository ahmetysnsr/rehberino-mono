using MediatR;
using Microsoft.AspNetCore.Mvc;
using Rehberio.Application.Features.Languages.Queries.GetLanguages;
using System.Threading.Tasks;

namespace Rehberio.API.Controllers
{
    [ApiController]
    [Route("api/languages")]
    public class LanguageController : Controller
    {
        private readonly IMediator _mediator;

        public LanguageController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _mediator.Send(new GetLanguagesQuery());
            return Ok(result);
        }
    }
}
