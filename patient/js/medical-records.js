
document.addEventListener("DOMContentLoaded", function () {

    const PATIENT_KEY = "patients";
    const RECORD_KEY = "medicalRecords";

    const recordForm = document.getElementById("medicalRecordForm");
    const recordTable = document.getElementById("medicalRecordsTable");
    const patientSelect = document.getElementById("recordPatient");
    const searchInput = document.getElementById("recordSearch");
    const formSection = document.getElementById("medicalFormSection");

    // =====================================
    // STORAGE FUNCTIONS
    // =====================================

    function readStorage(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Storage error:", error);
            return [];
        }
    }

    function saveStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error("Unable to save data:", error);
            return false;
        }
    }

    function generateRecordId() {
        const records = readStorage(RECORD_KEY);
        let id;

        do {
            id = "MED" + Date.now().toString().slice(-8) +
                Math.floor(Math.random() * 100);
        } while (records.some(record => record.id === id));

        return id;
    }

    function showMessage(message, type = "success") {
        const element = document.getElementById("recordMessage");

        if (!element) return;

        element.textContent = message;
        element.style.color =
            type === "success" ? "#059669" : "#dc2626";
    }

    // =====================================
    // LOAD REGISTERED PATIENTS
    // =====================================

    function loadPatients() {

        if (!patientSelect) return;

        const patients = readStorage(PATIENT_KEY);

        patientSelect.innerHTML =
            '<option value="">Select patient</option>';

        patients.forEach(function (patient) {

            const option = document.createElement("option");

            option.value = patient.id;
            option.textContent =
                patient.name + " (" + patient.id + ")";

            patientSelect.appendChild(option);

        });

    }

    // =====================================
    // UPDATE STATISTICS
    // =====================================

    function updateStatistics() {

        const records = readStorage(RECORD_KEY);

        const uniquePatients = new Set(
            records.map(record => record.patientId)
        );

        const totalElement =
            document.getElementById("totalRecords");

        const patientsElement =
            document.getElementById("patientsWithRecords");

        const diagnosisElement =
            document.getElementById("diagnosisCount");

        if (totalElement) {
            totalElement.textContent = records.length;
        }

        if (patientsElement) {
            patientsElement.textContent = uniquePatients.size;
        }

        if (diagnosisElement) {
            diagnosisElement.textContent = records.filter(
                record => record.diagnosis
            ).length;
        }

    }

    // =====================================
    // DISPLAY MEDICAL RECORDS
    // =====================================

    function renderRecords(searchTerm = "") {

        if (!recordTable) return;

        const records = readStorage(RECORD_KEY);

        const filteredRecords = records.filter(function (record) {

            const searchData = [
                record.id,
                record.patientId,
                record.patientName,
                record.doctor,
                record.diagnosis
            ].join(" ").toLowerCase();

            return searchData.includes(searchTerm.toLowerCase());

        });

        recordTable.innerHTML = "";

        if (filteredRecords.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 7;
            cell.className = "empty-message";

            cell.textContent = searchTerm
                ? "No matching medical records found."
                : "No medical records available.";

            row.appendChild(cell);
            recordTable.appendChild(row);

            updateStatistics();
            return;
        }

        filteredRecords.forEach(function (record) {

            const row = document.createElement("tr");

            function addCell(value) {
                const cell = document.createElement("td");
                cell.textContent = value || "N/A";
                row.appendChild(cell);
            }

            addCell(record.id);
            addCell(record.patientId);
            addCell(record.patientName);
            addCell(record.doctor);
            addCell(record.diagnosis);
            addCell(record.visitDate);

            // ACTION BUTTONS
            const actionCell = document.createElement("td");

            const viewButton = document.createElement("button");

            viewButton.type = "button";
            viewButton.textContent = "View";
            viewButton.className = "action-button edit-button";

            viewButton.addEventListener("click", function () {

                alert(
                    "Medical Record: " + record.id +
                    "\nPatient: " + record.patientName +
                    "\nDoctor: " + record.doctor +
                    "\nDiagnosis: " + record.diagnosis +
                    "\nSymptoms: " + (record.symptoms || "N/A") +
                    "\nTreatment: " + record.treatment +
                    "\nPrescription: " + (record.prescription || "N/A") +
                    "\nNotes: " + (record.notes || "N/A")
                );

            });

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.className = "action-button delete-button";

            deleteButton.addEventListener("click", function () {

                const confirmed = confirm(
                    "Delete medical record " + record.id + "?"
                );

                if (!confirmed) return;

                const updatedRecords = readStorage(RECORD_KEY).filter(
                    item => item.id !== record.id
                );

                if (saveStorage(RECORD_KEY, updatedRecords)) {

                    renderRecords(
                        searchInput ? searchInput.value.trim() : ""
                    );

                    showMessage("Medical record deleted successfully.");

                } else {

                    showMessage(
                        "Unable to delete medical record.",
                        "error"
                    );

                }

            });

            actionCell.appendChild(viewButton);
            actionCell.appendChild(deleteButton);

            row.appendChild(actionCell);

            recordTable.appendChild(row);

        });

        updateStatistics();

    }

    // =====================================
    // ADD MEDICAL RECORD
    // =====================================

    if (recordForm) {

        const visitDateInput =
            document.getElementById("visitDate");

        if (visitDateInput) {
            visitDateInput.value =
                new Date().toISOString().split("T")[0];
        }

        recordForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const patients = readStorage(PATIENT_KEY);
            const records = readStorage(RECORD_KEY);

            const patientId = patientSelect.value;

            const patient = patients.find(
                item => item.id === patientId
            );

            if (!patient) {
                showMessage(
                    "Please select a registered patient.",
                    "error"
                );
                return;
            }

            const doctor = document.getElementById("doctorName")
                .value.trim();

            const diagnosis = document.getElementById("diagnosis")
                .value.trim();

            const treatment = document.getElementById("treatment")
                .value.trim();

            const visitDate = visitDateInput.value;

            if (!doctor || !diagnosis || !treatment || !visitDate) {
                showMessage(
                    "Please complete all required fields.",
                    "error"
                );
                return;
            }

            const newRecord = {

                id: generateRecordId(),

                patientId: patient.id,

                patientName: patient.name,

                doctor: doctor,

                visitDate: visitDate,

                diagnosis: diagnosis,

                symptoms: document.getElementById("symptoms")
                    .value.trim(),

                treatment: treatment,

                prescription: document.getElementById("prescription")
                    .value.trim(),

                notes: document.getElementById("notes")
                    .value.trim(),

                createdAt: new Date().toISOString()

            };

            records.push(newRecord);

            if (!saveStorage(RECORD_KEY, records)) {

                showMessage(
                    "Unable to save medical record.",
                    "error"
                );

                return;
            }

            recordForm.reset();

            if (visitDateInput) {
                visitDateInput.value =
                    new Date().toISOString().split("T")[0];
            }

            renderRecords();

            showMessage(
                "Medical record saved successfully! ID: " + newRecord.id
            );

        });

    }

    // =====================================
    // SEARCH RECORDS
    // =====================================

    if (searchInput) {

        searchInput.addEventListener("input", function () {

            renderRecords(searchInput.value.trim());

        });

    }

    // =====================================
    // SHOW / HIDE RECORD FORM
    // =====================================

    const openFormButton =
        document.getElementById("openRecordForm");

    if (openFormButton && formSection) {

        openFormButton.addEventListener("click", function () {

            formSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    }

    // =====================================
    // CLEAR FORM
    // =====================================

    const clearButton =
        document.getElementById("clearRecordForm");

    if (clearButton && recordForm) {

        clearButton.addEventListener("click", function () {

            setTimeout(function () {

                const dateInput =
                    document.getElementById("visitDate");

                if (dateInput) {
                    dateInput.value =
                        new Date().toISOString().split("T")[0];
                }

            }, 0);

        });

    }

    // =====================================
    // INITIALIZE PAGE
    // =====================================

    loadPatients();
    renderRecords();

});
