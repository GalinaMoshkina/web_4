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

const refreshBtn = document.getElementById("refresh-btn");
const changeLocationBtn = document.getElementById("change-location-btn");
const addCityBtn = document.getElementById("add-city-btn");
const cityModal = document.getElementById("city-modal");
const cancelCityBtn = document.getElementById("cancel-city-btn");
const cityForm = document.getElementById("city-form");
const cityInput = document.getElementById("city-input");
const citySuggestions = document.getElementById("city-suggestions");
const cityError = document.getElementById("city-error");
const weatherContainer = document.getElementById("weather-container");
const citiesList = document.getElementById("cities-list");
const locationLabel = document.getElementById("location-label");

let selectedCity = null;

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
}

function showSuggestions(cities) {
    citySuggestions.innerHTML = "";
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
            selectedCity = city;
            cityError.textContent = "";
            hideSuggestions();
        });
        citySuggestions.appendChild(item);
    });
    citySuggestions.classList.remove("suggestions--hidden");
}

function openModal() {
    cityModal.classList.remove("modal--hidden");
}

function closeModal() {
    cityModal.classList.add("modal--hidden");
    cityInput.value = "";
    cityError.textContent = "";
    selectedCity = null;
    hideSuggestions();
}

addCityBtn.addEventListener("click", openModal);
changeLocationBtn.addEventListener("click", openModal);
cancelCityBtn.addEventListener("click", closeModal);
cityModal.querySelector(".modal__overlay").addEventListener("click", closeModal);

cityInput.addEventListener("input", () => {
    cityError.textContent = "";
    selectedCity = null;
    showSuggestions(filterCities(cityInput.value));
});

cityForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const city = findCityByName(cityInput.value);
    if (!city) {
        cityError.textContent = "Город не найден. Выберите город из списка.";
        return;
    }
    selectedCity = city;
    locationLabel.textContent = city.name;
    closeModal();
});

refreshBtn.addEventListener("click", () => {
    weatherContainer.innerHTML = "<p class=\"status-message\">Обновление данных...</p>";
});