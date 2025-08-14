import React, { useState, useEffect } from 'react';
import citiesData from './citiesTowns.js';

const WeatherCard = () => {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [time, setTime] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const cities = [...citiesData.bicolTowns, ...citiesData.philippineCities];

  const apiKey = 'be4d3a78b29707c2cbbd5a662d35fbc6';

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options = {
        timeZone: 'Asia/Manila',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      };
      setTime(new Intl.DateTimeFormat('en-US', options).format(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchWeather = async (selectedCity = city) => {
    if (!selectedCity) return;
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${selectedCity}&appid=${apiKey}&units=metric`
      );
      const data = await response.json();
      if (data.cod === 200) {
        setWeather(data);
        setSuggestions([]);

        const { lat, lon } = data.coord;

        const forecastRes = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
        );
        const forecastData = await forecastRes.json();

        // Group 3-hour intervals by date
        const dailyMap = {};
        forecastData.list.forEach((entry) => {
          const date = entry.dt_txt.split(' ')[0];
          if (!dailyMap[date]) {
            dailyMap[date] = [];
          }
          dailyMap[date].push(entry);
        });

        // Extract 5 daily mid-day forecasts
        const dailyForecasts = Object.keys(dailyMap)
          .slice(1, 6) // Skip today
          .map((date) => {
            const entries = dailyMap[date];
            const midday =
              entries.find((e) => e.dt_txt.includes('12:00:00')) ||
              entries[Math.floor(entries.length / 2)];
            return midday;
          });

        setForecast(dailyForecasts);
      } else {
        alert('City not found');
      }
    } catch (error) {
      console.error('Error fetching weather:', error);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      fetchWeather();
    }
  };

  const handleSelectSuggestion = (name) => {
    setCity(name);
    setSuggestions([]);
    fetchWeather(name);
  };

  return (
    <>
      {/* Top: Search and Time */}
      <div className="bg-slate-500/40 backdrop-blur-md w-full px-6 py-4 flex items-center justify-between">
        <div className="w-1/3"></div>

        {/* Search bar + Suggestions */}
        <div className="w-1/3 relative">
          <input
            type="text"
            placeholder="Search for location"
            value={city}
            onChange={(e) => {
              const input = e.target.value;
              setCity(input);
              const filtered = cities.filter((item) =>
                item.toLowerCase().startsWith(input.toLowerCase())
              );
              setSuggestions(input ? filtered : []);
            }}
            onKeyDown={handleKeyDown}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <img
            src="/search-icon.png"
            alt="search"
            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 cursor-pointer"
            onClick={() => fetchWeather()}
          />
          {suggestions.length > 0 && (
            <ul className="absolute z-10 w-full bg-white rounded-md shadow mt-1 text-black max-h-40 overflow-y-auto">
              {suggestions.map((item, index) => (
                <li
                  key={index}
                  onClick={() => handleSelectSuggestion(item)}
                  className="px-4 py-2 hover:bg-blue-100 cursor-pointer"
                >
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Philippine Time */}
        <div className="w-1/3 flex justify-end pr-6 text-white text-sm font-medium">
          <div className="border border-white/50 rounded-lg px-4 py-2 backdrop-blur-sm bg-white/10 text-center font-semibold flex flex-col items-center">
            <p className="text-xs">Philippine Standard Time</p>
            <p className="text-base">{time}</p>
            <p className="text-sm">
              {new Intl.DateTimeFormat('en-PH', {
                timeZone: 'Asia/Manila',
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              }).format(new Date())}
            </p>
          </div>
        </div>
      </div>

      {/* Current Weather */}
      {weather && (
        <>
          <div className="mt-3 mx-auto w-[400px] bg-white/30 backdrop-blur-md rounded-lg shadow p-4 text-white text-center">
            <h2 className="text-2xl font-bold">{weather.name}</h2>
            <p className="text-4xl font-semibold">{weather.main.temp}°C</p>
            <p className="capitalize">{weather.weather[0].description}</p>
            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt={weather.weather[0].description}
              className="mx-auto"
            />
          </div>

          {/* Forecast Section */}
          {forecast.length > 0 && (
            <div className="mt-6 mx-auto max-w-4xl bg-white/10 backdrop-blur-md rounded-lg shadow p-6 text-white">
              <h2 className="text-xl font-bold mb-4 text-center">5-Day Forecast</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {forecast.map((day, index) => (
                  <div key={index} className="bg-white/20 rounded p-3 text-center">
                    <p className="font-semibold text-sm">
                      {new Date(day.dt * 1000).toLocaleDateString('en-PH', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                    <img
                      src={`https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`}
                      alt={day.weather[0].description}
                      className="w-12 h-12 mx-auto"
                    />
                    <p className="text-sm capitalize">{day.weather[0].description}</p>
                    <p className="text-sm">Temp: {Math.round(day.main.temp)}°C</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
};

export default WeatherCard;
