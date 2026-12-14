
document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "patients";
    let patients = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

    const modal = document.getElementById("patientModal");
    const form = document.getElementById("patientForm");
    const openButton = document.getElementById("openPatientModal");
    const closeButton = document.getElementById("closeModal");
    const cancelButton = document.getElementById("cancelModal");

    if (!modal || !form || !openButton) {
        console.error("Patient modal, form, or Add Patient button is missing.");
        return;
    }

    function savePatients() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    }

    function openModal() {
        form.reset();
        document.getElementById("patientId").value = "";
        document.getElementById("modalTitle").textContent = "Register New Patient";
        document.getElementById("submitBtn").textContent = "Register Patient";
        modal.style.display = "flex";
        modal.classList.add("active");
    }

    function closeModal() {
        modal.style.display = "none";
        modal.classList.remove("active");
        form.reset();
    }

    function renderPatients() {
        const grid = document.getElementById("patientGrid");
        const empty = document.getElementById("emptyState");

        grid.innerHTML = "";

        patients.forEach(patient => {
            const card = document.createElement("div");
            card.className = "patient-card";

            const name = document.createElement("h3");
            name.textContent = patient.name;

            const details = document.createElement("p");
            details.textContent =
                `Age: ${patient.age} | Gender: ${patient.gender} | Blood: ${patient.bloodGroup}`;

            const phone = document.createElement("p");
            phone.textContent = "Phone: " + patient.phone;

            const edit = document.createElement("button");
            edit.type = "button";
            edit.textContent = "Edit";
            edit.onclick = () => editPatient(patient.id);

            const remove = document.createElement("button");
            remove.type = "button";
            remove.textContent = "Delete";
            remove.onclick = () => deletePatient(patient.id);

            card.append(name, details, phone, edit, remove);
            grid.appendChild(card);
        });

        empty.style.display = patients.length ? "none" : "block";

        document.getElementById("totalPatients").textContent =
            patients.length + " Patients";

        document.getElementById("totalStat").textContent = patients.length;
        document.getElementById("activeStat").textContent =
            patients.filter(p => p.status === "Active").length;
        document.getElementById("maleStat").textContent =
            patients.filter(p => p.gender === "Male").length;
        document.getElementById("femaleStat").textContent =
            patients.filter(p => p.gender === "Female").length;
    }

    function editPatient(id) {
        const patient = patients.find(p => p.id === id);
        if (!patient) return;

        document.getElementById("patientId").value = patient.id;
        document.getElementById("patientName").value = patient.name;
        document.getElementById("patientAge").value = patient.age;
        document.getElementById("patientGender").value = patient.gender;
        document.getElementById("bloodGroup").value = patient.bloodGroup;
        document.getElementById("patientPhone").value = patient.phone;
        document.getElementById("patientEmail").value = patient.email;
        document.getElementById("patientAddress").value = patient.address;
        document.getElementById("patientStatus").value = patient.status;

        document.getElementById("modalTitle").textContent = "Edit Patient";
        document.getElementById("submitBtn").textContent = "Update Patient";

        modal.style.display = "flex";
        modal.classList.add("active");
    }

    function deletePatient(id) {
        if (!confirm("Are you sure you want to delete this patient?")) return;

        patients = patients.filter(p => p.id !== id);
        savePatients();
        renderPatients();
    }

    openButton.addEventListener("click", openModal);

    closeButton.addEventListener("click", closeModal);
    cancelButton.addEventListener("click", closeModal);

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const id = document.getElementById("patientId").value;

        const patient = {
            id: id || Date.now().toString(),
            name: document.getElementById("patientName").value.trim(),
            age: document.getElementById("patientAge").value,
            gender: document.getElementById("patientGender").value,
            bloodGroup: document.getElementById("bloodGroup").value,
            phone: document.getElementById("patientPhone").value.trim(),
            email: document.getElementById("patientEmail").value.trim(),
            address: document.getElementById("patientAddress").value.trim(),
            status: document.getElementById("patientStatus").value
        };

        if (id) {
            patients = patients.map(p => p.id === id ? patient : p);
        } else {
            patients.push(patient);
        }

        savePatients();
        renderPatients();
        closeModal();

        alert("Patient saved successfully!");
    });

    document.getElementById("patientSearch").addEventListener("input", renderPatients);
    document.getElementById("genderFilter").addEventListener("change", renderPatients);
    document.getElementById("bloodFilter").addEventListener("change", renderPatients);

    renderPatients();
});
