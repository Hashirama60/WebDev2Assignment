const input = document.getElementById("cityInput");
const button = document.getElementById("searchBtn");
const result = document.getElementById("weatherResult");
const historyList = document.getElementById("history");

window.onload = loadHistory;

button.addEventListener("click", () => {
    const city = input.value.trim();
    if (!city) return alert("Enter a city");
    getWeather(city);
});

function getWeather(city) {

    result.innerHTML = "Fetching weather...";
    fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}`)
        .then(res => res.json())
        .then(data => {
            if (!data.results) throw new Error("City not found");
            const lat = data.results[0].latitude;
            const lon = data.results[0].longitude;
            return fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        })
        .then(res => res.json())
        .then(weather => {
            const temp = weather.current_weather.temperature;
            const wind = weather.current_weather.windspeed;

            result.innerHTML = `
                <h2>${city}</h2>
                <p>Temperature: ${temp} °C</p>
                <p>Wind Speed: ${wind} km/h</p>
            `;
            saveCity(city);
        })
        .catch(() => {
            result.innerHTML = "Error fetching weather data.";
        });
}

function saveCity(city) {
    let history = JSON.parse(localStorage.getItem("cities")) || [];

    if (!history.includes(city)) history.push(city);
    localStorage.setItem("cities", JSON.stringify(history));
    loadHistory();
}

function loadHistory() {

    historyList.innerHTML = "";
    let history = JSON.parse(localStorage.getItem("cities")) || [];

    history.forEach(city => {
        const li = document.createElement("li");
        li.textContent = city;
        li.onclick = () => getWeather(city);
        historyList.appendChild(li);
    });
}
