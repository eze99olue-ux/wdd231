
import { setupNavigation, setCurrentYear } from "./shared.js";

setupNavigation();
setCurrentYear();

const checklistItems = document.querySelectorAll(".planning-task");
const progressBar = document.querySelector("#progress-bar");
const progressText = document.querySelector("#progress-text");
const resetButton = document.querySelector("#reset-checklist");

const CHECKLIST_KEY = "soevents-planning-checklist";

function loadChecklist() {
    try {
        const savedItems = JSON.parse(localStorage.getItem(CHECKLIST_KEY));

        if (!Array.isArray(savedItems)) return;

        checklistItems.forEach((item) => {
            item.checked = savedItems.includes(item.value);
        });
    } catch (error) {
        console.error("Could not load checklist:", error);
    }
}

function updateProgress() {
    const completedTasks = [...checklistItems].filter(
        (item) => item.checked
    ).length;

    const totalTasks = checklistItems.length;
    const percentage = totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    progressBar.style.width = `${percentage}%`;
    progressText.textContent =
        `${percentage}% completed (${completedTasks} of ${totalTasks} tasks)`;

    const savedItems = [...checklistItems]
        .filter((item) => item.checked)
        .map((item) => item.value);

    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(savedItems));
}

checklistItems.forEach((item) => {
    item.addEventListener("change", updateProgress);
});

resetButton.addEventListener("click", () => {
    checklistItems.forEach((item) => {
        item.checked = false;
    });

    updateProgress();
});

loadChecklist();
updateProgress();

// Preselect a service when a visitor arrives from the Services page.
const queryParameters = new URLSearchParams(window.location.search);
const requestedService = queryParameters.get("service");
const serviceSelect = document.querySelector("#service");

if (requestedService && serviceSelect) {
    const matchingOption = [...serviceSelect.options].find(
        (option) => option.value === requestedService
    );

    if (matchingOption) {
        serviceSelect.value = requestedService;
    } else {
        const otherOption = [...serviceSelect.options].find(
            (option) => option.value === "Other"
        );

        if (otherOption) {
            serviceSelect.value = "Other";
        }
    }
}

// Do not allow an event date in the past.
const eventDate = document.querySelector("#date");

if (eventDate) {
    const today = new Date();
    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    eventDate.min = localDate;
}
