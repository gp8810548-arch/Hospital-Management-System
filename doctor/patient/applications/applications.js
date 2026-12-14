
document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "hospitalApplications";

    let applications = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );

    const modal = document.getElementById("applicationModal");
    const form = document.getElementById("applicationForm");

    const addButton = document.getElementById("addApplicationBtn");
    const closeButton = document.getElementById("closeModal");
    const cancelButton = document.getElementById("cancelModal");

    const table = document.getElementById("applicationTable");
    const searchInput = document.getElementById("searchApplication");
    const typeFilter = document.getElementById("typeFilter");
    const statusFilter = document.getElementById("statusFilter");

    const nameInput = document.getElementById("applicantName");
    const phoneInput = document.getElementById("applicantPhone");
    const emailInput = document.getElementById("applicantEmail");
    const detailsInput = document.getElementById("applicationDetails");

    function saveData() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
    }

    function openModal() {
        form.reset();
        document.getElementById("applicationId").value = "";

        document.getElementById("modalTitle").textContent =
            "Add New Application";

        document.getElementById("saveBtn").textContent =
            "Save Application";

        document.getElementById("applicationDate").value =
            new Date().toISOString().split("T")[0];

        modal.classList.add("active");
    }

    function closeModal() {
        modal.classList.remove("active");
        form.reset();
    }

    function updateStatistics() {
        document.getElementById("totalApplications").textContent =
            applications.length;

        document.getElementById("pendingApplications").textContent =
            applications.filter(a => a.status === "Pending").length;

        document.getElementById("approvedApplications").textContent =
            applications.filter(a => a.status === "Approved").length;

        document.getElementById("rejectedApplications").textContent =
            applications.filter(a => a.status === "Rejected").length;
    }

    function renderApplications() {
        const search = searchInput.value.toLowerCase().trim();
        const selectedType = typeFilter.value;
        const selectedStatus = statusFilter.value;

        const filtered = applications.filter(app => {

            const matchesSearch =
                app.name.toLowerCase().includes(search) ||
                app.phone.toLowerCase().includes(search) ||
                app.email.toLowerCase().includes(search) ||
                app.details.toLowerCase().includes(search);

            const matchesType =
                !selectedType || app.type === selectedType;

            const matchesStatus =
                !selectedStatus || app.status === selectedStatus;

            return matchesSearch && matchesType && matchesStatus;
        });

        table.innerHTML = "";

        filtered.forEach(app => {
            const row = document.createElement("tr");

            const applicantCell = document.createElement("td");
            applicantCell.textContent = app.name;

            const typeCell = document.createElement("td");
            typeCell.textContent =
                app.type === "Admission"
                    ? "Patient Admission"
                    : "Job Application";

            const contactCell = document.createElement("td");
            contactCell.textContent = app.phone + " / " + app.email;

            const detailsCell = document.createElement("td");
            detailsCell.textContent = app.details;

            const dateCell = document.createElement("td");
            dateCell.textContent = app.date;

            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");
            statusBadge.className = "status " + app.status.toLowerCase();
            statusBadge.textContent = app.status;
            statusCell.appendChild(statusBadge);

            const actionsCell = document.createElement("td");
            actionsCell.className = "action-buttons";

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "edit-btn";
            editButton.addEventListener("click", () => editApplication(app.id));

            const approveButton = document.createElement("button");
            approveButton.textContent = "Approve";
            approveButton.className = "approve-btn";
            approveButton.addEventListener("click", () =>
                changeStatus(app.id, "Approved")
            );

            const rejectButton = document.createElement("button");
            rejectButton.textContent = "Reject";
            rejectButton.className = "reject-btn";
            rejectButton.addEventListener("click", () =>
                changeStatus(app.id, "Rejected")
            );

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.addEventListener("click", () =>
                deleteApplication(app.id)
            );

            actionsCell.append(
                editButton,
                approveButton,
                rejectButton,
                deleteButton
            );

            row.append(
                applicantCell,
                typeCell,
                contactCell,
                detailsCell,
                dateCell,
                statusCell,
                actionsCell
            );

            table.appendChild(row);
        });

        document.getElementById("emptyState").style.display =
            filtered.length === 0 ? "block" : "none";

        updateStatistics();
    }

    function editApplication(id) {
        const app = applications.find(item => item.id === id);
        if (!app) return;

        document.getElementById("applicationId").value = app.id;
        document.getElementById("applicationType").value = app.type;
        nameInput.value = app.name;
        phoneInput.value = app.phone;
        emailInput.value = app.email;
        detailsInput.value = app.details;
        document.getElementById("applicationDate").value = app.date;
        document.getElementById("applicationStatus").value = app.status;

        document.getElementById("modalTitle").textContent =
            "Edit Application";

        document.getElementById("saveBtn").textContent =
            "Update Application";

        modal.classList.add("active");
    }

    function changeStatus(id, status) {
        applications = applications.map(app =>
            app.id === id ? { ...app, status } : app
        );

        saveData();
        renderApplications();
    }

    function deleteApplication(id) {
        if (!confirm("Are you sure you want to delete this application?")) {
            return;
        }

        applications = applications.filter(app => app.id !== id);

        saveData();
        renderApplications();
    }

    addButton.addEventListener("click", openModal);
    closeButton.addEventListener("click", closeModal);
    cancelButton.addEventListener("click", closeModal);

    modal.addEventListener("click", event => {
        if (event.target === modal) closeModal();
    });

    form.addEventListener("submit", event => {
        event.preventDefault();

        const id = document.getElementById("applicationId").value;

        const application = {
            id: id || Date.now().toString(),
            type: document.getElementById("applicationType").value,
            name: nameInput.value.trim(),
            phone: phoneInput.value.trim(),
            email: emailInput.value.trim(),
            details: detailsInput.value.trim(),
            date: document.getElementById("applicationDate").value,
            status: document.getElementById("applicationStatus").value
        };

        if (id) {
            applications = applications.map(app =>
                app.id === id ? application : app
            );
        } else {
            applications.push(application);
        }

        saveData();
        renderApplications();
        closeModal();

        alert("Application saved successfully!");
    });

    searchInput.addEventListener("input", renderApplications);
    typeFilter.addEventListener("change", renderApplications);
    statusFilter.addEventListener("change", renderApplications);

    renderApplications();
});
