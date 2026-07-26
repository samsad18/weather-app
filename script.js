// Selecting DOM elements
let city = document.querySelector("#city");
let check = document.querySelector("#check");
let tempIcon = document.querySelector("#tempIcon");
let weatherCountry = document.querySelector("#weatherCountry");
let temperature = document.querySelector("#temperature");
let weatherDescription = document.querySelector("#weatherDescription");
let feelsLike = document.querySelector("#feelsLike");
let humidity = document.querySelector("#humidity");
let latitude = document.querySelector("#latitude");
let longitude = document.querySelector("#longitude");
let windSpeed = document.querySelector("#windSpeed");
let windDirection = document.querySelector("#windDirection");
let pressure = document.querySelector("#pressure");
let secondaryCondition = document.querySelector("#secondaryCondition");

// API Key (Should be moved to a backend PHP script for security)
const API_KEY = "44d8a604c3e02db6af46241220ddbb19";

// Load last searched city from localStorage
window.addEventListener("load", () => {
    const lastCity = localStorage.getItem("lastCity");
    if (lastCity) {
        city.value = lastCity;
        getAndDisplayWeather(lastCity, true);
    }
});

// Event listener for checking weather
check.addEventListener("click", () => {
    const cityName = city.value.trim();
    if (cityName) {
        localStorage.setItem("lastCity", cityName);
        getAndDisplayWeather(cityName, false);
    } else {
        alert("Please enter a city name.");
    }
});

// Function to get and display weather
async function getAndDisplayWeather(cityName, loadFromStorage = false) {
    let data;
    const cacheKey = `weatherData_${cityName}`;
    const cacheTimeKey = `${cacheKey}_timestamp`;
    const currentTime = new Date().getTime();

    if (loadFromStorage && localStorage.getItem(cacheKey)) {
        // Load cached data if available and recent (within 30 minutes)
        const cacheTime = localStorage.getItem(cacheTimeKey);
        if (cacheTime && (currentTime - cacheTime < 30 * 60 * 1000)) {
            data = JSON.parse(localStorage.getItem(cacheKey));
        }
    } else if (navigator.onLine) {
        try {
            const url = `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&lang=en&units=metric&appid=${API_KEY}`;
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`City not found or API limit exceeded. Status: ${response.status}`);
            }
            data = await response.json();

            // Store data with timestamp
            localStorage.setItem(cacheKey, JSON.stringify(data));
            localStorage.setItem(cacheTimeKey, currentTime);
            sessionStorage.setItem(cacheKey, JSON.stringify(data));

        } catch (error) {
            console.error("Error fetching weather data:", error);
            alert("Could not retrieve weather data. Please check the city name or try again later.");
            return;
        }
    } else {
        if (sessionStorage.getItem(cacheKey)) {
            data = JSON.parse(sessionStorage.getItem(cacheKey));
        } else {
            alert("No cached data available. Please connect to the internet to fetch data.");
            return;
        }
    }

    // Display weather data
    weatherCountry.innerText = `${data.name} / ${data.sys.country}`;
    temperature.innerHTML = `${data.main.temp}°<b>C</b>`;
    feelsLike.innerText = `Feels Like ${data.main.feels_like}°C`;
    humidity.innerText = `Humidity: ${data.main.humidity}%`;
    latitude.innerText = `Latitude: ${data.coord.lat}`;
    longitude.innerText = `Longitude: ${data.coord.lon}`;
    windSpeed.innerText = `Wind Speed: ${data.wind.speed} m/s`;
    windDirection.innerText = `Wind Direction: ${data.wind.deg}°`;
    pressure.innerText = `Pressure: ${data.main.pressure} hPa`;

    if (data.weather.length > 1) {
        secondaryCondition.innerText = `Secondary Condition: ${data.weather[1].description}`;
    } else {
        secondaryCondition.innerText = "Secondary Condition: None";
    }

    // Dynamic background based on weather condition with fallback
    let weatherQuery = data.weather[0].main.toLowerCase();
    let bgImage = `https://source.unsplash.com/1600x900/?${weatherQuery}`;
    document.body.style.backgroundImage = `url('${bgImage}')`;

    document.body.style.backgroundImage.onerror = () => {
        document.body.style.backgroundImage = "url('default-weather.jpg')";
    };
}
