using System;

namespace Rehberio.Application.DTOs
{
    public record LanguageDto(Guid Id, string Name, string NativeName, string Code);
}
