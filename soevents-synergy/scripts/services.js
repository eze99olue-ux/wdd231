
import { setupNavigation, setCurrentYear } from "./shared.js";

setupNavigation();
setCurrentYear();

const servicesContainer = document.querySelector("#services-container");
const favouritesContainer = document.querySelector("#favourites-container");
const searchInput = document.querySelector("#service-search");
const categoryFilter = document.querySelector("#category-filter");
const statusMessage = document.querySelector("#service-status");
const serviceDialog = document.querySelector("#service-dialog");
const dialogDetails = document.querySelector("#dialog-details");
const dialogClose = document.querySelector("#dialog-close");

let services = [];

const STORAGE_KEY = "soevents-favourite-services";

function getSavedFavourites() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error("Could not read saved favourites:", error);
        return [];
    }
}

function saveFavourites(favourites) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favourites));
}

function createServiceCard(service, isFavourite = false) {
    const article = document.createElement("article");
    article.className = "service-card";

    const heading = document.createElement("h2");
    heading.textContent = `${service.icon} ${service.name}`;

    const category = document.createElement("p");
    category.className = "service-category";
    category.textContent = service.category;

    const description = document.createElement("p");
    description.textContent = service.description;

    const actions = document.createElement("div");
    actions.className = "service-actions";

    const detailsButton = document.createElement("button");
    detailsButton.type = "button";
    detailsButton.className = "secondary-button";
    detailsButton.textContent = "View Details";
    detailsButton.dataset.action = "details";
    detailsButton.dataset.id = service.id;

    const favouriteButton = document.createElement("button");
    favouriteButton.type = "button";
    favouriteButton.className = "secondary-button";
    favouriteButton.textContent = isFavourite ? "Remove Saved" : "Save Service";
    favouriteButton.dataset.action = "favourite";
    favouriteButton.dataset.id = service.id;

    const contactLink = document.createElement("a");
    contactLink.className = "text-link";
    contactLink.href = `contact.html?service=${encodeURIComponent(service.name)}`;
    contactLink.textContent = "Enquire";

    actions.append(detailsButton, favouriteButton, contactLink);
    article.append(heading, category, description, actions);

    return article;
}

function displayServices(serviceList) {
    servicesContainer.replaceChildren();

    if (serviceList.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No services match your search. Try another keyword or category.";
        servicesContainer.append(message);
        return;
    }

    serviceList.forEach((service) => {
        servicesContainer.append(createServiceCard(service));
    });
}

function displayFavourites() {
    const favouriteIds = getSavedFavourites();
    const favouriteServices = services.filter((service) =>
        favouriteIds.includes(service.id)
    );

    favouritesContainer.replaceChildren();

    if (favouriteServices.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "You have not saved any services yet.";
        favouritesContainer.append(message);
        return;
    }

    favouriteServices.forEach((service) => {
        favouritesContainer.append(createServiceCard(service, true));
    });
}

function filterServices() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;

    const filteredServices = services.filter((service) => {
        const matchesSearch = [
            service.name,
            service.category,
            service.description,
            service.details
        ].some((value) => value.toLowerCase().includes(searchTerm));

        const matchesCategory =
            selectedCategory === "all" ||
            service.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayServices(filteredServices);
    statusMessage.textContent =
        `${filteredServices.length} service(s) found.`;
}

function showServiceDetails(serviceId) {
    const service = services.find((item) => item.id === Number(serviceId));

    if (!service) return;

    const heading = document.createElement("h2");
    heading.textContent = `${service.icon} ${service.name}`;

    const category = document.createElement("p");
    category.textContent = `Category: ${service.category}`;

    const description = document.createElement("p");
    description.textContent = service.description;

    const details = document.createElement("p");
    details.textContent = service.details;

    const enquiryLink = document.createElement("a");
    enquiryLink.className = "primary-button";
    enquiryLink.href = `contact.html?service=${encodeURIComponent(service.name)}`;
    enquiryLink.textContent = "Make an Enquiry";

    dialogDetails.replaceChildren(heading, category, description, details, enquiryLink);
    serviceDialog.showModal();
}

async function loadServices() {
    try {
        statusMessage.textContent = "Loading services...";

        const response = await fetch("data/services.json");

        if (!response.ok) {
            throw new Error(`Unable to load services: ${response.status}`);
        }

        services = await response.json();

        if (!Array.isArray(services)) {
            throw new Error("The services data has an invalid format.");
        }

        displayServices(services);
        displayFavourites();
        statusMessage.textContent = `${services.length} services available.`;

    } catch (error) {
        console.error("Service loading error:", error);
        statusMessage.textContent =
            "Sorry, services could not be loaded. Please try again later.";
    }
}

servicesContainer.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const serviceId = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "details") {
        showServiceDetails(serviceId);
    }

    if (action === "favourite") {
        const favourites = getSavedFavourites();

        const updatedFavourites = favourites.includes(serviceId)
            ? favourites.filter((id) => id !== serviceId)
            : [...favourites, serviceId];

        saveFavourites(updatedFavourites);
        displayFavourites();
        filterServices();
    }
});

favouritesContainer.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button || button.dataset.action !== "favourite") return;

    const serviceId = Number(button.dataset.id);
    const updatedFavourites = getSavedFavourites().filter(
        (id) => id !== serviceId
    );

    saveFavourites(updatedFavourites);
    displayFavourites();
    filterServices();
});

searchInput.addEventListener("input", filterServices);
categoryFilter.addEventListener("change", filterServices);

dialogClose.addEventListener("click", () => {
    serviceDialog.close();
});

serviceDialog.addEventListener("click", (event) => {
    if (event.target === serviceDialog) {
        serviceDialog.close();
    }
});

loadServices();
