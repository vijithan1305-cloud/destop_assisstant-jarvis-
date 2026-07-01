/**
 * WeatherWidget Component — Displays weather information
 * Design: Neural Core — Holographic Sci-Fi HUD
 */

import { useState, useEffect } from 'react';
import { Cloud, Sun, CloudRain, CloudLightning, Wind, Droplets, Thermometer } from 'lucide-react';

interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  location: string;
}

export default function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWeather();
  }, []);

  const fetchWeather = async () => {
    try {
      // Try to get user's location and fetch weather from OpenWeatherMap
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
      });
      const { latitude, longitude } = position.coords;

      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=YOUR_API_KEY&units=metric`
      );
      if (res.ok) {
        const data = await res.json();
        setWeather({
          temp: Math.round(data.main.temp),
          condition: data.weather[0].main,
          humidity: data.main.humidity,
          windSpeed: Math.round(data.wind.speed * 3.6),
          location: data.name,
        });
      } else {
        throw new Error('API error');
      }
    } catch {
      // Fallback to a demo location
      setWeather({
        temp: 22,
        condition: 'Clear',
        humidity: 65,
        windSpeed: 12,
        location: 'Demo Location',
      });
    }
    setLoading(false);
  };

  const getWeatherIcon = (condition: string) => {
    const iconClass = 'w-5 h-5 text-cyan-400';
    switch (condition.toLowerCase()) {
      case 'clear':
      case 'sun':
        return <Sun className={iconClass} />;
      case 'clouds':
      case 'cloud':
        return <Cloud className={iconClass} />;
      case 'rain':
      case 'drizzle':
        return <CloudRain className={iconClass} />;
      case 'thunderstorm':
        return <CloudLightning className={iconClass} />;
      default:
        return <Cloud className={iconClass} />;
    }
  };

  if (loading) {
    return (
      <div className="glass-panel rounded-lg p-4">
        <div className="animate-pulse space-y-2">
          <div className="h-4 bg-cyan-500/10 rounded w-20" />
          <div className="h-3 bg-cyan-500/10 rounded w-32" />
        </div>
      </div>
    );
  }

  if (!weather) return null;

  return (
    <div className="glass-panel glass-panel-hover rounded-lg p-4 scanline relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

      <div className="flex items-center gap-3 mb-3">
        {getWeatherIcon(weather.condition)}
        <div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-cyan-500/70 font-mono">Weather</div>
          <div className="text-xs text-slate-400">{weather.location}</div>
        </div>
      </div>

      <div className="text-2xl font-bold text-white mb-3" style={{ fontFamily: 'Orbitron, sans-serif' }}>
        {weather.temp}°C
      </div>

      <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
        <div className="flex items-center gap-1.5 text-slate-400">
          <Wind className="w-3 h-3 text-cyan-500/60" />
          {weather.windSpeed} km/h
        </div>
        <div className="flex items-center gap-1.5 text-slate-400">
          <Droplets className="w-3 h-3 text-cyan-500/60" />
          {weather.humidity}%
        </div>
        <div className="flex items-center gap-1.5 text-slate-400 col-span-2">
          <Thermometer className="w-3 h-3 text-cyan-500/60" />
          {weather.condition}
        </div>
      </div>
    </div>
  );
}
