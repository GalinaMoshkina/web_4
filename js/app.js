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

function openModal() {
    cityModal.classList.remove("modal--hidden");
}

function closeModal() {
    cityModal.classList.add("modal--hidden");
    cityInput.value = "";
    cityError.textContent = "";
    citySuggestions.classList.add("suggestions--hidden");
}

addCityBtn.addEventListener("click", openModal);
changeLocationBtn.addEventListener("click", openModal);
cancelCityBtn.addEventListener("click", closeModal);

cityModal.querySelector(".modal__overlay").addEventListener("click", closeModal);

cityForm.addEventListener("submit", (event) => {
    event.preventDefault();
});

refreshBtn.addEventListener("click", () => {
    weatherContainer.innerHTML = "<p class=\"status-message\">Обновление данных...</p>";
});