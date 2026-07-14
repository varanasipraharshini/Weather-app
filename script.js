const API_KEY ="18e1a1d2e057a0c8fd0d5a96b6c9aca8";

const CURRENT_URL =
  "https://api.openweathermap.org/data/2.5/weather";

const FORECAST_URL =
  "https://api.openweathermap.org/data/2.5/forecast";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

const loader = document.getElementById("loader");
const errorMessage = document.getElementById("errorMessage");
const weatherCard = document.getElementById("weatherCard");

const cityName = document.getElementById("cityName");
const country = document.getElementById("country");
const temperature = document.getElementById("temperature");
const weatherCondition = document.getElementById("weatherCondition");
const weatherIcon = document.getElementById("weatherIcon");

const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const pressure = document.getElementById("pressure");
const visibility = document.getElementById("visibility");
const clouds = document.getElementById("clouds");
const feels = document.getElementById("feels");
const feelsLike = document.getElementById("feelsLike");

const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");

const liveTime = document.getElementById("liveTime");
const liveDate = document.getElementById("liveDate");

function showLoader() {
    loader.classList.remove("hidden");
}

function hideLoader() {
    loader.classList.add("hidden");
}

function showError(message) {

    errorMessage.textContent = message;

    errorMessage.classList.remove("hidden");

    weatherCard.classList.add("hidden");
}

function hideError() {

    errorMessage.classList.add("hidden");
}

function formatTime(unixTime) {

    return new Date(unixTime * 1000).toLocaleTimeString([], {

        hour: "2-digit",
        minute: "2-digit"

    });

}

function updateClock() {

    const now = new Date();

    liveTime.textContent =
        now.toLocaleTimeString();

    liveDate.textContent =
        now.toLocaleDateString(undefined, {

            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"

        });

}

updateClock();

setInterval(updateClock, 1000);

async function getWeather(city) {

    try {

        showLoader();

        hideError();

        const response = await fetch(

            `${CURRENT_URL}?q=${city}&appid=${API_KEY}&units=metric`

        );

        if (!response.ok) {

            const errorData = await response.json();
            throw new Error(errorData.message);

        }

        const data = await response.json();

        displayWeather(data);
        saveRecent(city);
        getForecast(city);

    }

    catch (error) {

        showError(error.message);

    }

    finally {

        hideLoader();

    }

}

function displayWeather(data) {

    weatherCard.classList.remove("hidden");

    cityName.textContent = data.name;

    country.textContent = data.sys.country;

    temperature.textContent =
        `${Math.round(data.main.temp)}°C`;

    weatherCondition.textContent =
        data.weather[0].main;

    weatherIcon.src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;

    weatherIcon.alt =
        data.weather[0].description;

    humidity.textContent =
        `${data.main.humidity}%`;

    wind.textContent =
        `${data.wind.speed} m/s`;

    pressure.textContent =
        `${data.main.pressure} hPa`;

    visibility.textContent =
        `${data.visibility / 1000} km`;

    clouds.textContent =
        `${data.clouds.all}%`;

    feels.textContent =
        `${Math.round(data.main.feels_like)}°C`;

    feelsLike.textContent =
        `Feels like ${Math.round(data.main.feels_like)}°C`;

    sunrise.textContent =
        formatTime(data.sys.sunrise);

    sunset.textContent =
        formatTime(data.sys.sunset);

    changeBackground(data.weather[0].main);
    setWeatherTip(data.weather[0].main);

}

function changeBackground(condition) {

    document.body.classList.remove(
        "sunny",
        "cloudy",
        "rainy",
        "storm",
        "snow",
        "night",
        "mist"
    );

    condition = condition.toLowerCase();

    if (condition.includes("clear")) {

        document.body.classList.add("sunny");

    }

    else if (condition.includes("cloud")) {

        document.body.classList.add("cloudy");

    }

    else if (condition.includes("rain")) {

        document.body.classList.add("rainy");

    }

    else if (condition.includes("thunder")) {

        document.body.classList.add("storm");

    }

    else if (condition.includes("snow")) {

        document.body.classList.add("snow");

    }

    else if (

        condition.includes("mist") ||

        condition.includes("fog") ||

        condition.includes("haze")

    ) {

        document.body.classList.add("mist");

    }

}



searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if (city === "") {

        showError("Please enter a city name.");

        return;

    }

    getWeather(city);

});

cityInput.addEventListener("keypress", (e) => {

    if (e.key === "Enter") {

        searchBtn.click();

    }

});

locationBtn.addEventListener("click", () => {

    if (!navigator.geolocation) {

        showError("Geolocation is not supported.");

        return;

    }

    navigator.geolocation.getCurrentPosition(

        async (position) => {

            const lat = position.coords.latitude;

            const lon = position.coords.longitude;

            try {

                showLoader();

                hideError();

                const response = await fetch(

                    `${CURRENT_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`

                );

                const data = await response.json();

                displayWeather(data);

                getForecastByCoords(lat, lon);

            }

            catch {

                showError("Unable to fetch location weather.");

            }

            finally {

                hideLoader();

            }

        },

        () => {

            showError("Location permission denied.");

        }

    );

});

window.addEventListener("load", () => {

    getWeather("Hyderabad");

});

const forecastContainer = document.getElementById("forecast");
const hourlyContainer = document.getElementById("hourlyForecast");

const weatherTip = document.getElementById("weatherTip");
const aqi = document.getElementById("aqi");
const uv = document.getElementById("uv");

async function getForecast(city) {

    try {

        const response = await fetch(
            `${FORECAST_URL}?q=${city}&appid=${API_KEY}&units=metric`
        );

        if (!response.ok) {
            throw new Error("Forecast unavailable.");
        }

        const data = await response.json();

        displayHourlyForecast(data.list);

        displayFiveDayForecast(data.list);

        getAirQuality(
            data.city.coord.lat,
            data.city.coord.lon
        );

    } catch (error) {

        console.error(error);

    }

}

async function getForecastByCoords(lat, lon) {

    try {

        const response = await fetch(
            `${FORECAST_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );

        const data = await response.json();

        displayHourlyForecast(data.list);

        displayFiveDayForecast(data.list);

        getAirQuality(lat, lon);

    } catch (error) {

        console.error(error);

    }

}

function displayHourlyForecast(list) {

    hourlyContainer.innerHTML = "";

    list.slice(0, 8).forEach(item => {

        const card = document.createElement("div");

        card.className = "hour-card";

        const hour = new Date(item.dt * 1000)
            .toLocaleTimeString([], {
                hour: "numeric"
            });

        card.innerHTML = `
            <h4>${hour}</h4>

            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">

            <p>${Math.round(item.main.temp)}°C</p>

            <p>${item.weather[0].main}</p>
        `;

        hourlyContainer.appendChild(card);

    });

}

function displayFiveDayForecast(list) {

    forecastContainer.innerHTML = "";

    const days = {};

    list.forEach(item => {

        const date = item.dt_txt.split(" ")[0];

        if (!days[date]) {

            days[date] = item;

        }

    });

    Object.values(days)
        .slice(0, 5)
        .forEach(day => {

            const card = document.createElement("div");

            card.className = "forecast-card";

            const date = new Date(day.dt * 1000);

            card.innerHTML = `

                <h3>
                    ${date.toLocaleDateString(undefined,{
                        weekday:"short"
                    })}
                </h3>

                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">

                <h4>${Math.round(day.main.temp)}°C</h4>

                <p>${day.weather[0].main}</p>

                <small>
                    Humidity: ${day.main.humidity}%
                </small>

            `;

            forecastContainer.appendChild(card);

        });

}

function setWeatherTip(condition) {

    condition = condition.toLowerCase();

    let tip =
        "Have a wonderful day! 😊";

    if (condition.includes("rain")) {

        tip =
        "🌧️ Carry an umbrella.";

    }

    else if (condition.includes("clear")) {

        tip =
        "☀️ Wear sunglasses and stay hydrated.";

    }

    else if (condition.includes("cloud")) {

        tip =
        "☁️ Pleasant weather for outdoor activities.";

    }

    else if (condition.includes("snow")) {

        tip =
        "❄️ Wear warm clothes.";

    }

    else if (condition.includes("storm")) {

        tip =
        "⛈️ Stay indoors if possible.";

    }

    else if (

        condition.includes("mist") ||

        condition.includes("fog")

    ) {

        tip =
        "🌫️ Drive carefully due to low visibility.";

    }

    weatherTip.textContent = tip;

}

async function getAirQuality(lat, lon) {

    try {

        const response = await fetch(

            `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`

        );

        const data = await response.json();

        const value = data.list[0].main.aqi;

        const levels = {

            1:"Good",
            2:"Fair",
            3:"Moderate",
            4:"Poor",
            5:"Very Poor"

        };

        aqi.textContent =
            levels[value];

    }

    catch {

        aqi.textContent = "--";

    }

}

uv.textContent = "N/A";

const favoritesContainer = document.getElementById("favorites");
const recentContainer = document.getElementById("recentSearches");
const themeBtn = document.getElementById("themeBtn");
const unitBtn = document.getElementById("unitBtn");
const voiceBtn = document.getElementById("voiceBtn");

const FAVORITES_KEY = "weatherFavorites";
const RECENT_KEY = "weatherRecent";
const THEME_KEY = "weatherTheme";

function saveRecent(city) {

    let recent = JSON.parse(localStorage.getItem(RECENT_KEY)) || [];

    recent = recent.filter(item => item !== city);

    recent.unshift(city);

    if (recent.length > 10) {

        recent.pop();

    }

    localStorage.setItem(
        RECENT_KEY,
        JSON.stringify(recent)
    );

    displayRecent();

}

function displayRecent() {

    const recent =
        JSON.parse(localStorage.getItem(RECENT_KEY)) || [];

    recentContainer.innerHTML = "";

    recent.forEach(city => {

        const span = document.createElement("span");

        span.textContent = city;

        span.onclick = () => {

            cityInput.value = city;

            getWeather(city);

        };

        recentContainer.appendChild(span);

    });

}

function saveFavorite(city) {

    let favorites =
        JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];

    if (!favorites.includes(city)) {

        favorites.push(city);

    }

    localStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(favorites)
    );

    displayFavorites();

}

function displayFavorites() {

    const favorites =
        JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];

    favoritesContainer.innerHTML = "";

    favorites.forEach(city => {

        const div = document.createElement("div");

        div.className = "favorite-city";

        div.innerHTML =
        `
        <i class="fa-solid fa-heart"></i>
        <span>${city}</span>
        `;

        div.onclick = () => {

            getWeather(city);

        };

        favoritesContainer.appendChild(div);

    });

}


weatherCard.addEventListener("dblclick", () => {

    if (cityName.textContent !== "City") {

        saveFavorite(cityName.textContent);

        alert("Added to Favorites ❤️");

    }

});

function loadTheme() {

    const theme =
        localStorage.getItem(THEME_KEY);

    if (theme === "dark") {

        document.body.classList.add("dark");

        themeBtn.innerHTML =
        '<i class="fa-solid fa-sun"></i>';

    }

}

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const dark =
        document.body.classList.contains("dark");

    localStorage.setItem(
        THEME_KEY,
        dark ? "dark" : "light"
    );

    themeBtn.innerHTML = dark

        ? '<i class="fa-solid fa-sun"></i>'

        : '<i class="fa-solid fa-moon"></i>';

});

let isCelsius = true;

unitBtn.addEventListener("click", () => {

    let temp =
        parseFloat(temperature.textContent);

    let feel =
        parseFloat(feels.textContent);

    if (isNaN(temp)) return;

    if (isCelsius) {

        temp = temp * 9/5 + 32;

        feel = feel * 9/5 + 32;

        temperature.textContent =
            `${Math.round(temp)}°F`;

        feels.textContent =
            `${Math.round(feel)}°F`;

        unitBtn.textContent = "°F";

    }

    else {

        temp = (temp - 32) * 5/9;

        feel = (feel - 32) * 5/9;

        temperature.textContent =
            `${Math.round(temp)}°C`;

        feels.textContent =
            `${Math.round(feel)}°C`;

        unitBtn.textContent = "°C";

    }

    isCelsius = !isCelsius;

});

if ("webkitSpeechRecognition" in window) {

    const recognition =
        new webkitSpeechRecognition();

    recognition.lang = "en-US";

    recognition.continuous = false;

    recognition.interimResults = false;

    voiceBtn.addEventListener("click", () => {

        recognition.start();

    });

    recognition.onresult = (event) => {

        const city =
            event.results[0][0].transcript;

        cityInput.value = city;

        getWeather(city);

    };

}

document.addEventListener("keydown", (e) => {

    if (

        e.ctrlKey &&

        e.key.toLowerCase() === "k"

    ) {

        e.preventDefault();

        cityInput.focus();

    }

});

window.addEventListener("load", () => {

    loadTheme();

    displayFavorites();

    displayRecent();

});

