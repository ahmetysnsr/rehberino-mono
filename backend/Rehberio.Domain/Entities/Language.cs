using System.Collections.Generic;

namespace Rehberio.Domain.Entities
{
    public class Language : BaseEntity
    {
        public string Name { get; set; }
        public string NativeName { get; set; }
        public string Code { get; set; }

        public List<Organizer> Organizers { get; set; } = new();

        private Language() { }

        public Language(string name, string nativeName, string code)
        {
            Name = name;
            NativeName = nativeName;
            Code = code;
        }

        public static Language Create(string name, string nativeName, string code)
        {
            return new Language(name, nativeName, code);
        }
    }
}
