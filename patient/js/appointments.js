
document.addEventListener("DOMContentLoaded", function () {

    const APPOINTMENT_KEY = "appointments";

    const tableBody = document.getElementById(
        "patientAppointmentTable"
    );

    const searchInput = document.getElementById(
        "appointmentSearch"
    );

    // =====================================
    // READ APPOINTMENT DATA
    // =====================================

    function getAppointments() {
        try {
            const data = JSON.parse(
                localStorage.getItem(APPOINTMENT_KEY)
            );

            return Array.isArray(data) ? data : [];

        } catch (error) {
            console.error("Unable to read appointments:", error);
            return [];
        }
    }

    // =====================================
    // NORMALIZE APPOINTMENT STATUS
    // =====================================

    function getStatus(appointment) {

        const status = String(
            appointment.status || "Upcoming"
        ).toLowerCase();

        if (status.includes("complete")) {
            return "Completed";
        }

        if (status.includes("cancel")) {
            return "Cancelled";
        }

        return "Upcoming";
    }

    // =====================================
    // UPDATE STATISTICS
    // =====================================

    function updateStatistics(appointments) {

        const total = appointments.length;

        const completed = appointments.filter(
            item => getStatus(item) === "Completed"
        ).length;

        const cancelled = appointments.filter(
            item => getStatus(item) === "Cancelled"
        ).length;

        const upcoming = appointments.filter(
            item => getStatus(item) === "Upcoming"
        ).length;

        document.getElementById(
            "appointmentTotal"
        ).textContent = total;

        document.getElementById(
            "appointmentCompleted"
        ).textContent = completed;

        document.getElementById(
            "appointmentUpcoming"
        ).textContent = upcoming;

        document.getElementById(
            "appointmentCancelled"
        ).textContent = cancelled;
    }

    // =====================================
    // CREATE TABLE CELL
    // =====================================

    function createCell(value) {

        const cell = document.createElement("td");

        cell.textContent =
            value !== undefined && value !== null && value !== ""
                ? value
                : "N/A";

        return cell;
    }

    // =====================================
    // DISPLAY APPOINTMENTS
    // =====================================

    function renderAppointments(searchTerm = "") {

        if (!tableBody) return;

        const appointments = getAppointments();

        updateStatistics(appointments);

        const filteredAppointments = appointments.filter(
            function (appointment) {

                const searchableText = [

                    appointment.id,
                    appointment.appointmentId,
                    appointment.patientId,
                    appointment.patientName,
                    appointment.name,
                    appointment.doctor,
                    appointment.doctorName,
                    appointment.department

                ].join(" ").toLowerCase();

                return searchableText.includes(
                    searchTerm.toLowerCase()
                );

            }
        );

        tableBody.innerHTML = "";

        if (filteredAppointments.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 8;
            cell.className = "empty-message";

            cell.textContent = searchTerm
                ? "No matching appointments found."
                : "No appointment records available yet.";

            row.appendChild(cell);
            tableBody.appendChild(row);

            return;
        }

        filteredAppointments.forEach(function (appointment) {

            const row = document.createElement("tr");

            const status = getStatus(appointment);

            // Appointment ID
            row.appendChild(
                createCell(
                    appointment.id ||
                    appointment.appointmentId
                )
            );

            // Patient ID
            row.appendChild(
                createCell(appointment.patientId)
            );

            // Patient Name
            row.appendChild(
                createCell(
                    appointment.patientName ||
                    appointment.name
                )
            );

            // Doctor Name
            row.appendChild(
                createCell(
                    appointment.doctor ||
                    appointment.doctorName
                )
            );

            // Department
            row.appendChild(
                createCell(appointment.department)
            );

            // Appointment Date
            row.appendChild(
                createCell(
                    appointment.date ||
                    appointment.appointmentDate
                )
            );

            // Appointment Time
            row.appendChild(
                createCell(
                    appointment.time ||
                    appointment.appointmentTime
                )
            );

            // Status
            const statusCell = document.createElement("td");

            const statusBadge = document.createElement("span");

            statusBadge.textContent = status;
            statusBadge.className = "appointment-status";

            if (status === "Completed") {
                statusBadge.classList.add("status-completed");
            } else if (status === "Cancelled") {
                statusBadge.classList.add("status-cancelled");
            } else {
                statusBadge.classList.add("status-upcoming");
            }

            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);

            tableBody.appendChild(row);

        });

    }

    // =====================================
    // SEARCH APPOINTMENTS
    // =====================================

    if (searchInput) {

        searchInput.addEventListener("input", function () {

            renderAppointments(
                searchInput.value.trim()
            );

        });

    }

    // =====================================
    // INITIALIZE PAGE
    // =====================================

    renderAppointments();

});
