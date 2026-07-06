using MediatR;
using Rehberio.Application.DTOs;
using System.Collections.Generic;

namespace Rehberio.Application.Features.Languages.Queries.GetLanguages
{
    public record GetLanguagesQuery() : IRequest<List<LanguageDto>>;
}
