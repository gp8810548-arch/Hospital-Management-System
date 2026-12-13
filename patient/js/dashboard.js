
document.addEventListener("DOMContentLoaded", function () {
    loadDashboard();
});

function loadDashboard() {
    // Get saved data from localStorage
    const patients = JSON.parse(localStorage.getItem("patients")) || [];
    const medicalRecords =
        JSON.parse(localStorage.getItem("medicalRecords")) || [];
    const appointments =
        JSON.parse(localStorage.getItem("appointments")) || [];

    // Calculate dashboard statistics
    const totalPatients = patients.length;

    // Count patients registered today
    const today = new Date().toISOString().split("T")[0];

    const newPatients = patients.filter(patient => {
        const registrationDate = patient.registration || "";
        return registrationDate === today;
    }).length;

    const totalMedicalRecords = medicalRecords.length;
    const totalAppointments = appointments.length;

    // Update dashboard statistic cards
    updateElement("totalPatients", totalPatients);
    updateElement("newPatients", newPatients);
    updateElement("medicalRecords", totalMedicalRecords);
    updateElement("totalAppointments", totalAppointments);

    // Display recent patients
    displayRecentPatients(patients);
}

// Update an HTML element safely
function updateElement(elementId, value) {
    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = value;
    }
}

// Display the five most recently registered patients
function displayRecentPatients(patients) {
    const tableBody = document.getElementById("recentPatientsTable");

    if (!tableBody) return;

    tableBody.innerHTML = "";

    if (patients.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    No patients registered yet.
                </td>
            </tr>
        `;
        return;
    }

    // Sort patients by registration date, newest first
    const recentPatients = [...patients]
        .sort((a, b) => {
            return new Date(b.registration || 0) -
                   new Date(a.registration || 0);
        })
        .slice(0, 5);

    recentPatients.forEach(patient => {
        const row = document.createElement("tr");

        const patientId = patient.id || "N/A";
        const patientName = patient.name || "N/A";
        const patientAge = patient.age || "N/A";
        const patientGender = patient.gender || "N/A";
        const patientPhone = patient.phone || "N/A";

        row.innerHTML = `
            <td>${escapeHTML(patientId)}</td>
            <td>${escapeHTML(patientName)}</td>
            <td>${escapeHTML(String(patientAge))}</td>
            <td>${escapeHTML(patientGender)}</td>
            <td>${escapeHTML(patientPhone)}</td>
        `;

        tableBody.appendChild(row);
    });
}

// Prevent HTML injection when displaying patient information
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}
