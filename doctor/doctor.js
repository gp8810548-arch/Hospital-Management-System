
// ==========================================
// CAREPLUS - DOCTOR MANAGEMENT
// ==========================================

// Load existing doctor records
let doctors = JSON.parse(localStorage.getItem("doctors")) || [];

// HTML Elements
const doctorGrid = document.getElementById("doctorGrid");
const doctorForm = document.getElementById("doctorForm");
const doctorModal = document.getElementById("doctorModal");

const globalSearch = document.getElementById("globalSearch");
const specializationFilter = document.getElementById("specializationFilter");
const availabilityFilter = document.getElementById("availabilityFilter");

const emptyState = document.getElementById("emptyState");

// Save doctors to LocalStorage
function saveDoctors() {
    localStorage.setItem("doctors", JSON.stringify(doctors));
}

// Generate doctor initials
function getInitials(name) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0).toUpperCase())
        .join("");
}

// Escape HTML content
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Update dashboard statistics
function updateStatistics() {

    const available = doctors.filter(
        doctor => doctor.availability === "Available"
    ).length;

    const unavailable = doctors.length - available;

    const specializations = new Set(
        doctors.map(doctor => doctor.specialization)
    ).size;

    document.getElementById("totalDoctors").textContent = doctors.length;
    document.getElementById("totalStat").textContent = doctors.length;
    document.getElementById("availableStat").textContent = available;
    document.getElementById("unavailableStat").textContent = unavailable;

    document.getElementById("specializationStat").textContent =
        specializations;
}

// Display doctor cards
function displayDoctors() {

    const searchValue = globalSearch.value.toLowerCase().trim();
    const selectedSpecialization = specializationFilter.value;
    const selectedAvailability = availabilityFilter.value;

    const filteredDoctors = doctors.filter(doctor => {

        const matchesSearch =
            doctor.name.toLowerCase().includes(searchValue) ||
            doctor.specialization.toLowerCase().includes(searchValue) ||
            doctor.email.toLowerCase().includes(searchValue);

        const matchesSpecialization =
            !selectedSpecialization ||
            doctor.specialization === selectedSpecialization;

        const matchesAvailability =
            !selectedAvailability ||
            doctor.availability === selectedAvailability;

        return matchesSearch &&
            matchesSpecialization &&
            matchesAvailability;
    });

    doctorGrid.innerHTML = "";

    filteredDoctors.forEach(doctor => {

        const card = document.createElement("div");
        card.className = "doctor-card";

        const available = doctor.availability === "Available";

        const statusClass = available
            ? "status-available"
            : "status-unavailable";

        card.innerHTML = `
            <div class="doctor-avatar">
                ${escapeHTML(getInitials(doctor.name))}
            </div>

            <div class="doctor-info">

                <div class="doctor-name-row">
                    <h3>${escapeHTML(doctor.name)}</h3>

                    <button class="card-menu" type="button"
                        title="Doctor options">⋮</button>
                </div>

                <p class="specialty">
                    ${escapeHTML(doctor.specialization)}
                </p>

                <p class="doctor-status">
                    <span class="${statusClass}">
                        ${escapeHTML(doctor.availability)}
                    </span>
                </p>

                <p class="doctor-extra">
                    Experience:
                    <strong>${escapeHTML(doctor.experience)} Years</strong>
                </p>

                <p class="doctor-extra">
                    Phone: ${escapeHTML(doctor.phone)}
                </p>

                <p class="doctor-extra">
                    ${escapeHTML(doctor.email)}
                </p>

                <div class="card-actions">

                    <button class="edit-button"
                        data-action="edit"
                        data-id="${escapeHTML(doctor.id)}">
                        Edit
                    </button>

                    <button class="delete-button"
                        data-action="delete"
                        data-id="${escapeHTML(doctor.id)}">
                        Delete
                    </button>

                </div>

            </div>
        `;

        doctorGrid.appendChild(card);
    });

    emptyState.style.display =
        filteredDoctors.length === 0 ? "block" : "none";

    updateStatistics();
}

// Open modal
function openModal() {
    doctorModal.classList.add("show");
}

// Close modal
function closeModal() {
    doctorModal.classList.remove("show");
    doctorForm.reset();

    document.getElementById("doctorId").value = "";
    document.getElementById("modalTitle").textContent = "Add New Doctor";
    document.getElementById("submitBtn").textContent = "Add Doctor";
}

// New Doctor button
document.getElementById("openAddDoctor")
    .addEventListener("click", function() {

        closeModal();
        openModal();
    });

// Close buttons
document.getElementById("closeModal")
    .addEventListener("click", closeModal);

document.getElementById("cancelModal")
    .addEventListener("click", closeModal);

// Close when clicking outside modal
doctorModal.addEventListener("click", function(event) {

    if (event.target === doctorModal) {
        closeModal();
    }
});

// Add or Update Doctor
doctorForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const id = document.getElementById("doctorId").value;

    const doctor = {

        id: id ? Number(id) : Date.now(),

        name: document.getElementById("doctorName")
            .value.trim(),

        specialization: document.getElementById("specialization")
            .value,

        phone: document.getElementById("doctorPhone")
            .value.trim(),

        email: document.getElementById("doctorEmail")
            .value.trim(),

        experience: document.getElementById("experience")
            .value,

        availability: document.getElementById("availability")
            .value
    };

    if (id) {

        doctors = doctors.map(item =>
            item.id === Number(id) ? doctor : item
        );

        alert("Doctor updated successfully!");

    } else {

        doctors.push(doctor);

        alert("Doctor added successfully!");
    }

    saveDoctors();
    closeModal();
    displayDoctors();
});

// Edit and Delete using event delegation
doctorGrid.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);

    if (button.dataset.action === "edit") {
        editDoctor(id);
    }

    if (button.dataset.action === "delete") {
        deleteDoctor(id);
    }
});

// Edit Doctor
function editDoctor(id) {

    const doctor = doctors.find(item => item.id === id);

    if (!doctor) return;

    document.getElementById("doctorId").value = doctor.id;
    document.getElementById("doctorName").value = doctor.name;
    document.getElementById("specialization").value =
        doctor.specialization;
    document.getElementById("doctorPhone").value = doctor.phone;
    document.getElementById("doctorEmail").value = doctor.email;
    document.getElementById("experience").value = doctor.experience;
    document.getElementById("availability").value =
        doctor.availability;

    document.getElementById("modalTitle").textContent =
        "Edit Doctor Details";

    document.getElementById("submitBtn").textContent =
        "Update Doctor";

    openModal();
}

// Delete Doctor
function deleteDoctor(id) {

    const confirmation = confirm(
        "Are you sure you want to delete this doctor?"
    );

    if (!confirmation) return;

    doctors = doctors.filter(doctor => doctor.id !== id);

    saveDoctors();
    displayDoctors();

    alert("Doctor deleted successfully!");
}

// Search functionality
globalSearch.addEventListener("input", displayDoctors);

// Specialization filter
specializationFilter.addEventListener("change", displayDoctors);

// Availability filter
availabilityFilter.addEventListener("change", displayDoctors);

// Initial dashboard display
displayDoctors();
