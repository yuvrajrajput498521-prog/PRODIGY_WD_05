const apiKey = '8b6afa3f52c84f04607a2c19fdaa1d92'; // REPLACE WITH YOUR OPENWEATHERMAP API KEY

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    updateClock();
    setInterval(updateClock, 1000);
    updateWeather('London'); // Default city
});

function updateClock() {
    const now = new Date();
    document.getElementById('currentTime').innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    document.getElementById('currentDate').innerText = now.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short' });
}

async function updateWeather(city) {
    if (!city) return;

    try {
        // Fetch Current Weather
        const weatherRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`);
        const data = await weatherRes.json();

        if (data.cod !== 200) {
            alert("City not found. Please try again.");
            return;
        }

        // Fetch 5-Day Forecast
        const forecastRes = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`);
        const forecastData = await forecastRes.json();

        displayCurrent(data);
        displayForecast(forecastData);

    } catch (error) {
        console.error("Error fetching data:", error);
    }
}

function displayCurrent(data) {
    document.getElementById('temp').innerText = `${Math.round(data.main.temp)}°C`;
    document.getElementById('cityName').innerText = `${data.name}, ${data.sys.country}`;
    document.getElementById('condition').innerText = data.weather[0].description;
    document.getElementById('humidity').innerText = `${data.main.humidity}%`;
    document.getElementById('humidBar').style.width = `${data.main.humidity}%`;
    document.getElementById('wind').innerText = `${data.wind.speed} km/h`;
    document.getElementById('visibility').innerText = `${(data.visibility / 1000).toFixed(1)} km`;
    
    const iconCode = data.weather[0].icon;
    document.getElementById('mainIcon').src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
}

function displayForecast(data) {
    const grid = document.getElementById('forecastGrid');
    grid.innerHTML = '';

    // Filter to get one forecast per day (the one closest to noon)
    const dailyData = data.list.filter(item => item.dt_txt.includes("12:00:00"));

    dailyData.forEach(day => {
        const date = new Date(day.dt * 1000).toLocaleDateString('en', { weekday: 'short' });
        const temp = Math.round(day.main.temp);
        const icon = day.weather[0].icon;

        grid.innerHTML += `
            <div class="forecast-item">
                <p style="color: var(--text-dim); font-size: 0.8rem;">${date}</p>
                <img src="https://openweathermap.org/img/wn/${icon}.png" alt="icon">
                <h4 style="font-size: 1.2rem;">${temp}°</h4>
            </div>
        `;
    });
}

// Event Listeners
document.getElementById('searchBtn').addEventListener('click', () => {
    updateWeather(document.getElementById('cityInput').value);
});

document.getElementById('cityInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') updateWeather(e.target.value);
});