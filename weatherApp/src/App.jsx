import WeatherCard from './weatherCard';

function App() {
  return (
    <div className="min-h-screen bg-slate-700">
      {/* Header */}
      <div className="p-6 bg-slate-900 flex items-center gap-3">
        <img src="/weather-icon.png" alt="logo" className="w-8 h-8" />
        <h1 className="font-poppins text-3xl font-bold text-white">OneWeather</h1>
      </div>

      {/* Weather card */}
      <div className="">
        <WeatherCard />
      </div>    
    </div>
  );
}

export default App;
