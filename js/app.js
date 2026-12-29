const CITIES = [
    { name: "Москва", lat: 55.7558, lon: 37.6173 },
    { name: "Санкт-Петербург", lat: 59.9343, lon: 30.3351 },
    { name: "Новосибирск", lat: 55.0084, lon: 82.9357 },
    { name: "Екатеринбург", lat: 56.8389, lon: 60.6057 },
    { name: "Казань", lat: 55.7963, lon: 49.1088 },
    { name: "Нижний Новгород", lat: 56.3269, lon: 44.0059 },
    { name: "Челябинск", lat: 55.1644, lon: 61.4368 },
    { name: "Самара", lat: 53.1959, lon: 50.1002 },
    { name: "Омск", lat: 54.9885, lon: 73.3242 },
    { name: "Ростов-на-Дону", lat: 47.2357, lon: 39.7015 },
    { name: "Уфа", lat: 54.7388, lon: 55.9721 },
    { name: "Красноярск", lat: 56.0095, lon: 92.8719 },
    { name: "Воронеж", lat: 51.672, lon: 39.1843 },
    { name: "Пермь", lat: 58.0105, lon: 56.2502 },
    { name: "Волгоград", lat: 48.708, lon: 44.5133 },
    { name: "Краснодар", lat: 45.0355, lon: 38.9753 },
    { name: "Саратов", lat: 51.5336, lon: 46.0343 },
    { name: "Тюмень", lat: 57.153, lon: 65.5343 },
    { name: "Томск", lat: 56.4846, lon: 84.9482 },
    { name: "Иркутск", lat: 52.287, lon: 104.3050 },
    { name: "Владивосток", lat: 43.1155, lon: 131.8855 },
    { name: "Хабаровск", lat: 48.4827, lon: 135.0838 },
    { name: "Сочи", lat: 43.5855, lon: 39.7231 },
    { name: "Калининград", lat: 54.7104, lon: 20.4522 },
    { name: "Мурманск", lat: 68.9585, lon: 33.0827 },
    { name: "Лондон", lat: 51.5074, lon: -0.1278 },
    { name: "Париж", lat: 48.8566, lon: 2.3522 },
    { name: "Берлин", lat: 52.52, lon: 13.405 },
    { name: "Мадрид", lat: 40.4168, lon: -3.7038 },
    { name: "Рим", lat: 41.9028, lon: 12.4964 },
    { name: "Нью-Йорк", lat: 40.7128, lon: -74.006 },
    { name: "Токио", lat: 35.6762, lon: 139.6503 },
    { name: "Пекин", lat: 39.9042, lon: 116.4074 },
    { name: "Дубай", lat: 25.2048, lon: 55.2708 },
    { name: "Стамбул", lat: 41.0082, lon: 28.9784 }
];

const WEATHER_DESCRIPTIONS = {
    0: "Ясно",
    1: "Преимущественно ясно",
    2: "Переменная облачность",
    3: "Пасмурно",
    45: "Туман",
    48: "Туман с изморозью",
    51: "Слабая морось",
    53: "Морось",
    55: "Сильная морось",
    61: "Небольшой дождь",
    63: "Дождь",
    65: "Сильный дождь",
    71: "Небольшой снег",
    73: "Снег",
    75: "Сильный снег",
    80: "Небольшой ливень",
    81: "Ливень",
    82: "Сильный ливень",
    95: "Гроза",
    96: "Гроза с градом",
    99: "Сильная гроза с градом"
};

const refreshBtn = document.getElementById("refresh-btn");
const changeLocationBtn = document.getElementById("change-location-btn");
const addCityBtn = document.getElementById("add-city-btn");
const cityModal = document.getElementById("city-modal");
const cancelCityBtn = document.getElementById("cancel-city-btn");
const cityForm = document.getElementById("city-form");
const cityInput = document.getElementById("city-input");
const citySuggestions = document.getElementById("city-suggestions");
const cityError = document.getElementById("city-error");
const citySubmitBtn = document.getElementById("city-submit-btn");
const weatherContainer = document.getElementById("weather-container");
const citiesList = document.getElementById("cities-list");
const locationLabel = document.getElementById("location-label");
const modalTitle = document.getElementById("modal-title");

let currentLocation = null;
let additionalCities = [];
let modalMode = "current";
let activeRequests = 0;
let activeSuggestionIndex = -1;

function normalize(value) {
    return value.trim().toLowerCase();
}

function findCityByName(name) {
    const normalized = normalize(name);
    return CITIES.find((city) => normalize(city.name) === normalized) || null;
}

function filterCities(query) {
    const normalized = normalize(query);
    if (!normalized) {
        return [];
    }
    return CITIES.filter((city) => normalize(city.name).includes(normalized)).slice(0, 8);
}

function hideSuggestions() {
    citySuggestions.classList.add("suggestions--hidden");
    citySuggestions.innerHTML = "";
    activeSuggestionIndex = -1;
}

function updateActiveSuggestion(items) {
    items.forEach((item, index) => {
        item.classList.toggle("suggestions__item--active", index === activeSuggestionIndex);
    });
}

function showSuggestions(cities) {
    citySuggestions.innerHTML = "";
    activeSuggestionIndex = -1;
    if (cities.length === 0) {
        hideSuggestions();
        return;
    }
    cities.forEach((city) => {
        const item = document.createElement("li");
        item.className = "suggestions__item";
        item.textContent = city.name;
        item.addEventListener("mousedown", (event) => {
            event.preventDefault();
            cityInput.value = city.name;
            cityError.textContent = "";
            hideSuggestions();
        });
        citySuggestions.appendChild(item);
    });
    citySuggestions.classList.remove("suggestions--hidden");
}

function updateRefreshState() {
    if (activeRequests > 0) {
        refreshBtn.disabled = true;
        refreshBtn.textContent = "Обновление...";
    } else {
        refreshBtn.disabled = false;
        refreshBtn.textContent = "Обновить";
    }
}

function openModal(mode) {
    modalMode = mode;
    modalTitle.textContent = mode === "current" ? "Укажите город" : "Добавить город";
    citySubmitBtn.textContent = mode === "current" ? "Указать" : "Добавить";
    cityModal.classList.remove("modal--hidden");
    cityInput.focus();
}

function closeModal() {
    cityModal.classList.add("modal--hidden");
    cityInput.value = "";
    cityError.textContent = "";
    hideSuggestions();
}

function getWeatherDescription(code) {
    return WEATHER_DESCRIPTIONS[code] || "Неизвестно";
}

function formatDate(dateString) {
    const parts = dateString.split("-");
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return date.toLocaleDateString("ru-RU", {
        weekday: "short",
        day: "numeric",
        month: "short"
    });
}

function renderCurrentWeather(current) {
    const block = document.createElement("div");
    block.className = "current-weather";

    const temp = document.createElement("p");
    temp.className = "current-weather__temp";
    temp.textContent = `${current.temperature_2m}°`;

    const desc = document.createElement("p");
    desc.className = "current-weather__desc";
    const code = current.weather_code ?? current.weathercode;
    desc.textContent = getWeatherDescription(code);

    const detailsParts = [];
    if (current.relative_humidity_2m != null) {
        detailsParts.push(`Влажность ${current.relative_humidity_2m}%`);
    }
    if (current.wind_speed_10m != null) {
        detailsParts.push(`Ветер ${current.wind_speed_10m} км/ч`);
    }
    if (detailsParts.length > 0) {
        const details = document.createElement("p");
        details.className = "current-weather__details";
        details.textContent = detailsParts.join(" · ");
        block.appendChild(temp);
        block.appendChild(desc);
        block.appendChild(details);
    } else {
        block.appendChild(temp);
        block.appendChild(desc);
    }

    return block;
}

function renderForecast(data) {
    const wrapper = document.createElement("div");
    wrapper.className = "weather-wrapper";

    if (data.current) {
        wrapper.appendChild(renderCurrentWeather(data.current));
    }

    const daily = data.daily;
    const list = document.createElement("ul");
    list.className = "forecast-list";
    for (let i = 0; i < daily.time.length; i += 1) {
        const item = document.createElement("li");
        item.className = "forecast-list__item";
        const description = getWeatherDescription(daily.weathercode[i]);
        item.textContent = `${formatDate(daily.time[i])}: ${description}, от ${daily.temperature_2m_min[i]}° до ${daily.temperature_2m_max[i]}°`;
        list.appendChild(item);
    }
    wrapper.appendChild(list);

    return wrapper;
}

function renderStatus(container, message, retryFn) {
    container.innerHTML = "";
    const text = document.createElement("p");
    text.className = "status-message";
    text.textContent = message;
    container.appendChild(text);
    if (retryFn) {
        const retryBtn = document.createElement("button");
        retryBtn.type = "button";
        retryBtn.className = "btn btn--secondary btn--small status-retry";
        retryBtn.textContent = "Повторить";
        retryBtn.addEventListener("click", retryFn);
        container.appendChild(retryBtn);
    }
}

async function fetchWeatherData(location) {
    activeRequests += 1;
    updateRefreshState();
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Ошибка ответа сервера");
        }
        return await response.json();
    } finally {
        activeRequests -= 1;
        updateRefreshState();
    }
}

async function loadCurrentWeather(location) {
    renderStatus(weatherContainer, "Загрузка...");
    try {
        const data = await fetchWeatherData(location);
        weatherContainer.innerHTML = "";
        weatherContainer.appendChild(renderForecast(data));
    } catch (error) {
        renderStatus(weatherContainer, "Ошибка загрузки погоды", () => loadCurrentWeather(location));
    }
}

async function loadCityWeather(city, container) {
    renderStatus(container, "Загрузка...");
    try {
        const data = await fetchWeatherData(city);
        if (!container.isConnected) {
            return;
        }
        container.innerHTML = "";
        container.appendChild(renderForecast(data));
    } catch (error) {
        if (!container.isConnected) {
            return;
        }
        renderStatus(container, "Ошибка загрузки", () => loadCityWeather(city, container));
    }
}

function saveState() {
    localStorage.setItem("weather_state", JSON.stringify({
        currentLocation: currentLocation,
        additionalCities: additionalCities
    }));
}

function loadState() {
    try {
        const raw = localStorage.getItem("weather_state");
        if (!raw) {
            return null;
        }
        const data = JSON.parse(raw);
        if (!data || typeof data !== "object") {
            return null;
        }
        return {
            currentLocation: data.currentLocation || null,
            additionalCities: Array.isArray(data.additionalCities) ? data.additionalCities : []
        };
    } catch (error) {
        return null;
    }
}

function renderCities() {
    citiesList.innerHTML = "";
    if (additionalCities.length === 0) {
        const empty = document.createElement("p");
        empty.className = "status-message cities-list__empty";
        empty.textContent = "Дополнительные города не добавлены";
        citiesList.appendChild(empty);
        return;
    }
    additionalCities.forEach((city) => {
        const card = document.createElement("div");
        card.className = "city-card";
        const header = document.createElement("div");
        header.className = "city-card__header";
        const name = document.createElement("h3");
        name.className = "city-card__name";
        name.textContent = city.name;
        const actions = document.createElement("div");
        actions.className = "city-card__actions";
        const promoteBtn = document.createElement("button");
        promoteBtn.type = "button";
        promoteBtn.className = "btn btn--secondary btn--small";
        promoteBtn.textContent = "Сделать текущим";
        promoteBtn.addEventListener("click", () => {
            setCurrentLocation(city);
        });
        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn btn--secondary btn--small";
        removeBtn.textContent = "Удалить";
        removeBtn.addEventListener("click", () => {
            additionalCities = additionalCities.filter((c) => c.name !== city.name);
            saveState();
            renderCities();
        });
        actions.appendChild(promoteBtn);
        actions.appendChild(removeBtn);
        header.appendChild(name);
        header.appendChild(actions);
        const body = document.createElement("div");
        body.className = "city-card__body";
        card.appendChild(header);
        card.appendChild(body);
        citiesList.appendChild(card);
        loadCityWeather(city, body);
    });
}

function setCurrentLocation(location) {
    currentLocation = {
        name: location.name,
        lat: location.lat,
        lon: location.lon
    };
    additionalCities = additionalCities.filter((c) => c.name !== location.name);
    locationLabel.textContent = currentLocation.name;
    saveState();
    renderCities();
    loadCurrentWeather(currentLocation);
}

function addAdditionalCity(city) {
    additionalCities.push({
        name: city.name,
        lat: city.lat,
        lon: city.lon
    });
    saveState();
    renderCities();
}

function handleGeolocationError(message) {
    locationLabel.textContent = "Локация не выбрана";
    renderStatus(weatherContainer, message);
    openModal("current");
}

function initApp() {
    const state = loadState();
    if (state && state.currentLocation) {
        currentLocation = state.currentLocation;
        additionalCities = state.additionalCities;
        locationLabel.textContent = currentLocation.name;
        renderCities();
        loadCurrentWeather(currentLocation);
        return;
    }
    renderStatus(weatherContainer, "Запрос геолокации...");
    if (!navigator.geolocation) {
        handleGeolocationError("Геолокация недоступна в вашем браузере. Выберите город.");
        return;
    }
    navigator.geolocation.getCurrentPosition(
        (position) => {
            setCurrentLocation({
                name: "Текущее местоположение",
                lat: position.coords.latitude,
                lon: position.coords.longitude
            });
        },
        (error) => {
            let message = "Доступ к геолокации отклонён. Выберите город.";
            if (error && error.code === 2) {
                message = "Местоположение недоступно. Выберите город.";
            } else if (error && error.code === 3) {
                message = "Не удалось определить местоположение. Выберите город.";
            }
            handleGeolocationError(message);
        }
    );
}

addCityBtn.addEventListener("click", () => openModal("add"));
changeLocationBtn.addEventListener("click", () => openModal("current"));
cancelCityBtn.addEventListener("click", closeModal);
cityModal.querySelector(".modal__overlay").addEventListener("click", closeModal);

cityInput.addEventListener("input", () => {
    cityError.textContent = "";
    showSuggestions(filterCities(cityInput.value));
});

cityInput.addEventListener("keydown", (event) => {
    const items = citySuggestions.querySelectorAll(".suggestions__item");
    if (items.length === 0) {
        if (event.key === "Escape") {
            return;
        }
        return;
    }
    if (event.key === "ArrowDown") {
        event.preventDefault();
        activeSuggestionIndex = (activeSuggestionIndex + 1) % items.length;
        updateActiveSuggestion(items);
    } else if (event.key === "ArrowUp") {
        event.preventDefault();
        activeSuggestionIndex = activeSuggestionIndex <= 0 ? items.length - 1 : activeSuggestionIndex - 1;
        updateActiveSuggestion(items);
    } else if (event.key === "Enter" && activeSuggestionIndex >= 0) {
        event.preventDefault();
        const item = items[activeSuggestionIndex];
        cityInput.value = item.textContent;
        cityError.textContent = "";
        hideSuggestions();
    } else if (event.key === "Escape") {
        hideSuggestions();
        event.stopPropagation();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !cityModal.classList.contains("modal--hidden")) {
        closeModal();
    }
});

cityForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const city = findCityByName(cityInput.value);
    if (!city) {
        cityError.textContent = "Город не найден. Выберите город из списка.";
        return;
    }
    if (modalMode === "add") {
        if (additionalCities.some((c) => c.name === city.name)) {
            cityError.textContent = "Этот город уже добавлен.";
            return;
        }
        if (currentLocation && currentLocation.name === city.name) {
            cityError.textContent = "Этот город уже является текущим.";
            return;
        }
        addAdditionalCity(city);
    } else {
        setCurrentLocation(city);
    }
    closeModal();
});

refreshBtn.addEventListener("click", () => {
    if (currentLocation) {
        loadCurrentWeather(currentLocation);
    } else {
        renderStatus(weatherContainer, "Локация не выбрана");
    }
    renderCities();
});

initApp();