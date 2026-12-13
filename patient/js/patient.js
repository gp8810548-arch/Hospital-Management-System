
document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "patients";

    // ==========================================
    // 1. STORAGE FUNCTIONS
    // ==========================================

    function getPatients() {
        try {
            const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Error loading patients:", error);
            return [];
        }
    }

    function savePatients(patients) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
            return true;
        } catch (error) {
            console.error("Error saving patients:", error);
            return false;
        }
    }

    // ==========================================
    // 2. GENERATE PATIENT ID
    // ==========================================

    function generatePatientId() {
        const patients = getPatients();
        let id;

        do {
            id = "PAT" + Date.now().toString().slice(-8)
                + Math.floor(Math.random() * 100);
        } while (patients.some(patient => patient.id === id));

        return id;
    }

    // ==========================================
    // 3. MESSAGE FUNCTION
    // ==========================================

    function showMessage(elementId, message, type = "success") {
        const element = document.getElementById(elementId);

        if (!element) return;

        element.textContent = message;
        element.style.color =
            type === "success" ? "#059669" : "#dc2626";
    }

    // ==========================================
    // 4. PATIENT REGISTRATION
    // ==========================================

    const patientForm = document.getElementById("patientForm");

    if (patientForm) {

        const registrationInput =
            document.getElementById("registration");

        const patientIdInput =
            document.getElementById("patientId");

        const submitButton =
            document.getElementById("submitButton");

        if (registrationInput && !registrationInput.value) {
            registrationInput.value =
                new Date().toISOString().split("T")[0];
        }

        patientForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const patients = getPatients();

            const editingId = patientIdInput
                ? patientIdInput.value
                : "";

            const name = document.getElementById("name").value.trim();
            const age = Number(document.getElementById("age").value);
            const gender = document.getElementById("gender").value;
            const phone = document.getElementById("phone").value.trim();

            if (!name) {
                showMessage(
                    "formMessage",
                    "Please enter the patient's name.",
                    "error"
                );
                return;
            }

            if (!Number.isInteger(age) || age < 0 || age > 120) {
                showMessage(
                    "formMessage",
                    "Please enter a valid age.",
                    "error"
                );
                return;
            }

            if (!/^[0-9]{10}$/.test(phone)) {
                showMessage(
                    "formMessage",
                    "Enter a valid 10-digit phone number.",
                    "error"
                );
                return;
            }

            const duplicatePhone = patients.some(function (patient) {
                return patient.phone === phone &&
                    patient.id !== editingId;
            });

            if (duplicatePhone) {
                showMessage(
                    "formMessage",
                    "This phone number is already registered.",
                    "error"
                );
                return;
            }

            const existingPatient = patients.find(
                patient => patient.id === editingId
            );

            // Create patient object
            const patient = {

                id: editingId || generatePatientId(),

                name: name,

                age: age,

                gender: gender,

                status: existingPatient?.status || "Active",

                bloodGroup:
                    document.getElementById("bloodGroup").value,

                dob:
                    document.getElementById("dob").value,

                registration:
                    registrationInput.value,

                phone: phone,

                email:
                    document.getElementById("email").value.trim(),

                address:
                    document.getElementById("address").value.trim(),

                emergencyName:
                    document.getElementById("emergencyName").value.trim(),

                emergencyPhone:
                    document.getElementById("emergencyPhone").value.trim(),

                relationship:
                    document.getElementById("relationship").value,

                createdAt:
                    existingPatient?.createdAt ||
                    new Date().toISOString()
            };

            // Update existing patient
            if (editingId) {

                const index = patients.findIndex(
                    item => item.id === editingId
                );

                if (index === -1) {
                    showMessage(
                        "formMessage",
                        "Patient record not found.",
                        "error"
                    );
                    return;
                }

                patients[index] = patient;

            } else {

                patients.push(patient);

            }

            if (!savePatients(patients)) {
                showMessage(
                    "formMessage",
                    "Unable to save patient information.",
                    "error"
                );
                return;
            }

            showMessage(
                "formMessage",
                editingId
                    ? "Patient details updated successfully!"
                    : "Patient registered successfully! Patient ID: " + patient.id
            );

            patientForm.reset();

            if (patientIdInput) {
                patientIdInput.value = "";
            }

            if (submitButton) {
                submitButton.textContent = "Register Patient";
            }

            if (registrationInput) {
                registrationInput.value =
                    new Date().toISOString().split("T")[0];
            }

            if (editingId) {
                window.history.replaceState(
                    {},
                    document.title,
                    window.location.pathname
                );
            }

        });

    }

    // ==========================================
    // 5. PATIENT DIRECTORY
    // ==========================================

    const patientTableBody =
        document.getElementById("patientTableBody");

    const patientCount =
        document.getElementById("patientCount");

    const searchInput =
        document.getElementById("searchInput");

    // Create table cells safely
    function createCell(value) {

        const cell = document.createElement("td");

        cell.textContent =
            value !== undefined && value !== null && value !== ""
                ? value
                : "N/A";

        return cell;
    }

    // Display patient table
    function renderPatients(searchTerm = "") {

        if (!patientTableBody) return;

        const patients = getPatients();

        const filteredPatients = patients.filter(function (patient) {

            const searchData = [
                patient.id,
                patient.name,
                patient.phone,
                patient.gender,
                patient.bloodGroup,
                patient.status
            ].join(" ").toLowerCase();

            return searchData.includes(searchTerm.toLowerCase());

        });

        if (patientCount) {
            patientCount.textContent = patients.length;
        }

        patientTableBody.innerHTML = "";

        if (filteredPatients.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 9;
            cell.className = "empty-message";

            cell.textContent = searchTerm
                ? "No matching patients found."
                : "No patient records available. Register your first patient.";

            row.appendChild(cell);
            patientTableBody.appendChild(row);

            return;
        }

        // Display patient records
        filteredPatients.forEach(function (patient) {

            const row = document.createElement("tr");

            row.appendChild(createCell(patient.id));
            row.appendChild(createCell(patient.name));
            row.appendChild(createCell(patient.age));
            row.appendChild(createCell(patient.gender));
            row.appendChild(createCell(patient.bloodGroup));
            row.appendChild(createCell(patient.phone));
            row.appendChild(createCell(patient.registration));

            // STATUS COLUMN
            const statusCell = createCell(patient.status || "Active");

            const statusBadge = document.createElement("span");

            statusBadge.textContent = patient.status || "Active";
            statusBadge.className =
                (patient.status || "Active") === "Active"
                    ? "patient-status active"
                    : "patient-status inactive";

            statusCell.textContent = "";
            statusCell.appendChild(statusBadge);

            row.appendChild(statusCell);

            // ACTIONS COLUMN
            const actionCell = document.createElement("td");

            // PROFILE BUTTON
            const profileButton = document.createElement("button");

            profileButton.type = "button";
            profileButton.textContent = "Profile";
            profileButton.className =
                "action-button edit-button";

            profileButton.addEventListener("click", function () {

                window.location.href =
                    "patient-profile.html?id=" +
                    encodeURIComponent(patient.id);

            });

            // EDIT BUTTON
            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.className =
                "action-button edit-button";

            editButton.addEventListener("click", function () {

                window.location.href =
                    "add-patient.html?edit=" +
                    encodeURIComponent(patient.id);

            });

            // DELETE BUTTON
            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.className =
                "action-button delete-button";

            deleteButton.addEventListener("click", function () {

                const confirmation = confirm(
                    "Are you sure you want to delete " +
                    patient.name + "?"
                );

                if (!confirmation) return;

                const updatedPatients = getPatients().filter(
                    item => item.id !== patient.id
                );

                if (!savePatients(updatedPatients)) {
                    showMessage(
                        "listMessage",
                        "Unable to delete patient.",
                        "error"
                    );
                    return;
                }

                renderPatients(
                    searchInput ? searchInput.value.trim() : ""
                );

                showMessage(
                    "listMessage",
                    "Patient deleted successfully."
                );

            });

            actionCell.appendChild(profileButton);
            actionCell.appendChild(editButton);
            actionCell.appendChild(deleteButton);

            row.appendChild(actionCell);

            patientTableBody.appendChild(row);

        });

    }

    // ==========================================
    // 6. PATIENT SEARCH
    // ==========================================

    if (searchInput) {

        searchInput.addEventListener("input", function () {

            renderPatients(searchInput.value.trim());

        });

    }

    renderPatients();

    // ==========================================
    // 7. EDIT PATIENT INFORMATION
    // ==========================================

    const urlParams =
        new URLSearchParams(window.location.search);

    const editId = urlParams.get("edit");

    if (editId && patientForm) {

        const patients = getPatients();

        const patient = patients.find(
            item => item.id === editId
        );

        if (patient) {

            document.getElementById("patientId").value =
                patient.id;

            document.getElementById("name").value =
                patient.name || "";

            document.getElementById("age").value =
                patient.age || "";

            document.getElementById("gender").value =
                patient.gender || "";

            document.getElementById("bloodGroup").value =
                patient.bloodGroup || "";

            document.getElementById("dob").value =
                patient.dob || "";

            document.getElementById("registration").value =
                patient.registration || "";

            document.getElementById("phone").value =
                patient.phone || "";

            document.getElementById("email").value =
                patient.email || "";

            document.getElementById("address").value =
                patient.address || "";

            document.getElementById("emergencyName").value =
                patient.emergencyName || "";

            document.getElementById("emergencyPhone").value =
                patient.emergencyPhone || "";

            document.getElementById("relationship").value =
                patient.relationship || "";

            document.getElementById("submitButton").textContent =
                "Update Patient";

            const heading =
                document.querySelector(".page-intro h1");

            if (heading) {
                heading.textContent = "Edit Patient Details";
            }

        } else {

            showMessage(
                "formMessage",
                "Patient record not found.",
                "error"
            );

        }

    }

});
