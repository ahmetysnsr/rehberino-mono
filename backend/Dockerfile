FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Proje dosyalarını kopyala ve bağımlılıkları yükle (cache dostu)
COPY ["Rehberio.API/Rehberio.API.csproj", "Rehberio.API/"]
COPY ["Rehberio.Application/Rehberio.Application.csproj", "Rehberio.Application/"]
COPY ["Rehberio.Domain/Rehberio.Domain.csproj", "Rehberio.Domain/"]
COPY ["Rehberio.Infrastructure/Rehberio.Infrastructure.csproj", "Rehberio.Infrastructure/"]
RUN dotnet restore "Rehberio.API/Rehberio.API.csproj"

# Tüm kod tabanını kopyala ve projeyi derle
COPY . .
WORKDIR "/src/Rehberio.API"
RUN dotnet publish "Rehberio.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime imajı
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
EXPOSE 80

# Yayınlanan dosyaları runtime imajına kopyala
COPY --from=build /app/publish .

# Uygulamayı çalıştır
ENTRYPOINT ["dotnet", "Rehberio.API.dll"]
