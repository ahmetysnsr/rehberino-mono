import { useState, useEffect } from "react";
import { Badge, Loader, Group } from "@mantine/core";
import { IconCloudRain } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

export function WeatherWidget() {
    // 1. Hava durumu verisini tutacağımız State (Başlangıçta boş)
    const [weather, setWeather] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(true);
    const { t, i18n } = useTranslation();

    useEffect(() => {
        const fetchWeather = async () => {
            try {
                // Istanbul coordinates
                const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=41.0138&longitude=28.9497&current_weather=true');
                const data = await response.json();
                
                if (data && data.current_weather) {
                    const temp = data.current_weather.temperature;
                    const code = data.current_weather.weathercode;
                    // Simple weather code mapping
                    let desc = t('weather.clear', 'Açık');
                    if (code > 0 && code <= 3) desc = t('weather.partlyCloudy', 'Parçalı Bulutlu');
                    if (code > 3 && code <= 49) desc = t('weather.foggy', 'Sisli');
                    if (code >= 50 && code <= 69) desc = t('weather.rainy', 'Yağmurlu');
                    if (code >= 70 && code <= 79) desc = t('weather.snowy', 'Karlı');
                    if (code >= 80) desc = t('weather.heavyRain', 'Sağanak Yağışlı');

                    const city = t('weather.istanbul', 'İstanbul');
                    setWeather(`${city}: ${temp}°C ${desc}`);
                } else {
                    setWeather(t('home.weatherUnavailable'));
                }
            } catch (error) {
                setWeather(t('home.weatherUnavailable'));
            } finally {
                setLoading(false);
            }
        };

        fetchWeather();
    }, [t, i18n.language]);

    return (
        <Group gap="xs" mb="lg" justify="center">
            {loading ? (
                <Loader color="blue" size="sm" type="dots" />
            ) : (
                <Badge color="blue" variant="light" leftSection={<IconCloudRain size={14} />}>
                    {weather}
                </Badge>
            )}
        </Group>
    );
}
