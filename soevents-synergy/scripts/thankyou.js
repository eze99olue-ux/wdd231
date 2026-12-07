
import { setupNavigation, setCurrentYear } from "./shared.js";

setupNavigation();
setCurrentYear();

const submissionDetails = document.querySelector("#submission-details");
const parameters = new URLSearchParams(window.location.search);

const fields = [
    ["name", "Full Name"],
    ["email", "Email Address"],
    ["phone", "Phone Number"],
    ["eventType", "Event Type"],
    ["date", "Proposed Event Date"],
    ["guests", "Estimated Guests"],
    ["location", "Event Location"],
    ["service", "Service Required"],
    ["budget", "Estimated Budget"],
    ["message", "Additional Information"]
];

let hasDetails = false;

fields.forEach(([key, label]) => {
    const value = parameters.get(key);

    if (value && value.trim() !== "") {
        const term = document.createElement("dt");
        term.textContent = label;

        const description = document.createElement("dd");
        description.textContent = value;

        submissionDetails.append(term, description);
        hasDetails = true;
    }
});

if (!hasDetails) {
    const message = document.createElement("p");
    message.textContent = "No enquiry details were submitted.";
    submissionDetails.append(message);
}
