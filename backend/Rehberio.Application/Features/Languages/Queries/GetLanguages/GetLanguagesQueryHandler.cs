using MediatR;
using Rehberio.Application.DTOs;
using Rehberio.Application.Repositories;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace Rehberio.Application.Features.Languages.Queries.GetLanguages
{
    public class GetLanguagesQueryHandler : IRequestHandler<GetLanguagesQuery, List<LanguageDto>>
    {
        private readonly ILanguageRepository _languageRepository;

        public GetLanguagesQueryHandler(ILanguageRepository languageRepository)
        {
            _languageRepository = languageRepository;
        }

        public async Task<List<LanguageDto>> Handle(GetLanguagesQuery request, CancellationToken cancellationToken)
        {
            var languages = await _languageRepository.GetAllLanguagesAsync();
            return languages.Select(l => l.ToDto()).ToList();
        }
    }
}
