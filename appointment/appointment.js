
const STORAGE_KEY = "hospitalAppointments";

let appointments = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let editingId = null;

const form = document.getElementById("appointmentForm");
const patientName = document.getElementById("patientName");
const phone = document.getElementById("phone");
const doctorName = document.getElementById("doctorName");
const appointmentDate = document.getElementById("appointmentDate");
const appointmentTime = document.getElementById("appointmentTime");
const reason = document.getElementById("reason");
const appointmentTable = document.getElementById("appointmentTable");
const searchAppointment = document.getElementById("searchAppointment");

appointmentDate.min = new Date().toLocaleDateString("en-CA");

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

function resetForm() {
    form.reset();
    editingId = null;
    document.getElementById("formTitle").textContent =
        "Book New Appointment";
    document.getElementById("saveButton").textContent =
        "Book Appointment";
    appointmentDate.min = new Date().toLocaleDateString("en-CA");
}

function updateDashboard() {
    const today = new Date().toLocaleDateString("en-CA");

    document.getElementById("totalCount").textContent =
        appointments.length;

    document.getElementById("todayCount").textContent =
        appointments.filter(a =>
            a.date === today && a.status !== "Cancelled"
        ).length;

    document.getElementById("completedCount").textContent =
        appointments.filter(a => a.status === "Completed").length;

    document.getElementById("cancelledCount").textContent =
        appointments.filter(a => a.status === "Cancelled").length;
}

function isTimeAvailable(date, time, doctor, currentId) {
    return !appointments.some(a =>
        a.id !== currentId &&
        a.date === date &&
        a.time === time &&
        a.doctor.toLowerCase() === doctor.toLowerCase() &&
        a.status !== "Cancelled"
    );
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const patient = patientName.value.trim();
    const contact = phone.value.trim();
    const doctor = doctorName.value.trim();
    const date = appointmentDate.value;
    const time = appointmentTime.value;
    const appointmentReason = reason.value.trim();

    if (!/^[0-9]{10}$/.test(contact)) {
        alert("Enter a valid 10-digit mobile number.");
        return;
    }

    if (date < new Date().toLocaleDateString("en-CA")) {
        alert("Please select today or a future date.");
        return;
    }

    if (!isTimeAvailable(date, time, doctor, editingId)) {
        alert("This doctor already has an appointment at this date and time.");
        return;
    }

    if (editingId !== null) {
        const appointment = appointments.find(a => a.id === editingId);

        if (appointment) {
            appointment.patient = patient;
            appointment.phone = contact;
            appointment.doctor = doctor;
            appointment.date = date;
            appointment.time = time;
            appointment.reason = appointmentReason;
        }

        alert("Appointment updated successfully!");
    } else {
        const newAppointment = {
            id: "APT-" + Date.now(),
            patient,
            phone: contact,
            doctor,
            date,
            time,
            reason: appointmentReason,
            status: "Pending"
        };

        appointments.push(newAppointment);
        alert("Appointment booked successfully!");
    }

    saveData();
    resetForm();
    displayAppointments();
});

function editAppointment(id) {
    const appointment = appointments.find(a => a.id === id);
    if (!appointment || appointment.status === "Cancelled") return;

    editingId = id;

    patientName.value = appointment.patient;
    phone.value = appointment.phone;
    doctorName.value = appointment.doctor;
    appointmentDate.value = appointment.date;
    appointmentTime.value = appointment.time;
    reason.value = appointment.reason;

    document.getElementById("formTitle").textContent =
        "Edit / Reschedule Appointment";

    document.getElementById("saveButton").textContent =
        "Update Appointment";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateStatus(id, status) {
    const appointment = appointments.find(a => a.id === id);
    if (!appointment) return;

    if (status === "Cancelled") {
        if (!confirm("Are you sure you want to cancel this appointment?")) {
            return;
        }
    }

    appointment.status = status;
    saveData();
    displayAppointments();
}

function displayAppointments() {
    appointmentTable.innerHTML = "";

    const search = searchAppointment.value.toLowerCase();

    const filtered = appointments.filter(a =>
        a.patient.toLowerCase().includes(search) ||
        a.doctor.toLowerCase().includes(search) ||
        a.id.toLowerCase().includes(search)
    );

    document.getElementById("emptyMessage").style.display =
        filtered.length === 0 ? "block" : "none";

    filtered.forEach(a => {
        const row = document.createElement("tr");

        const values = [
            a.id, a.patient, a.phone, a.doctor,
            a.date, a.time, a.reason
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const statusSpan = document.createElement("span");
        statusSpan.className = "status " + a.status;
        statusSpan.textContent = a.status;
        statusCell.appendChild(statusSpan);
        row.appendChild(statusCell);

        const actions = document.createElement("td");

        if (a.status !== "Cancelled" && a.status !== "Completed") {
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "edit-btn";
            editButton.addEventListener("click", () => editAppointment(a.id));
            actions.appendChild(editButton);

            const confirmButton = document.createElement("button");
            confirmButton.textContent = "Confirm";
            confirmButton.addEventListener("click",
                () => updateStatus(a.id, "Confirmed"));
            actions.appendChild(confirmButton);

            const completeButton = document.createElement("button");
            completeButton.textContent = "Complete";
            completeButton.className = "complete-btn";
            completeButton.addEventListener("click",
                () => updateStatus(a.id, "Completed"));
            actions.appendChild(completeButton);

            const cancelButton = document.createElement("button");
            cancelButton.textContent = "Cancel";
            cancelButton.className = "cancel-btn";
            cancelButton.addEventListener("click",
                () => updateStatus(a.id, "Cancelled"));
            actions.appendChild(cancelButton);
        }

        row.appendChild(actions);
        appointmentTable.appendChild(row);
    });

    updateDashboard();
}

searchAppointment.addEventListener("input", displayAppointments);

document.getElementById("resetButton").addEventListener("click", resetForm);

displayAppointments();
// ===============================
// APPOINTMENT CALENDAR
// ===============================

let calendarCurrentDate = new Date();
let calendarSelectedDate = new Date();

function displayAppointmentCalendar() {

    const year = calendarCurrentDate.getFullYear();
    const month = calendarCurrentDate.getMonth();

    const monthNames = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];

    document.getElementById("calendarMonthYear").textContent =
        monthNames[month] + " " + year;

    const calendarDays = document.getElementById("calendarDays");
    calendarDays.innerHTML = "";

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const appointments = JSON.parse(
        localStorage.getItem("hospitalAppointments") || "[]"
    );

    // Empty spaces before the first day
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        calendarDays.appendChild(empty);
    }

    // Display calendar dates
    for (let day = 1; day <= totalDays; day++) {

        const dateString =
            `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const dateBox = document.createElement("div");
        dateBox.className = "calendar-day";
        dateBox.textContent = day;

        const hasAppointments = appointments.some(
            appointment => appointment.date === dateString
        );

        const dayAppointments = appointments.filter(
    appointment => appointment.date === dateString
);

if (dayAppointments.length > 0) {
    dateBox.classList.add("has-appointments");

    const statuses = dayAppointments.map(
        appointment => (appointment.status || "Pending").toLowerCase()
    );

    if (statuses.includes("confirmed")) {
        dateBox.classList.add("status-confirmed");
    } else if (statuses.includes("pending")) {
        dateBox.classList.add("status-pending");
    } else if (statuses.includes("completed")) {
        dateBox.classList.add("status-completed");
    } else if (statuses.includes("cancelled")) {
        dateBox.classList.add("status-cancelled");
    }
}

        const today = new Date();

        if (
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear()
        ) {
            dateBox.classList.add("today");
        }

        if (dateString === formatCalendarDate(calendarSelectedDate)) {
            dateBox.classList.add("selected");
        }

        dateBox.addEventListener("click", function () {
            calendarSelectedDate = new Date(year, month, day);
            displayAppointmentCalendar();
            showCalendarAppointments(dateString);
        });

        calendarDays.appendChild(dateBox);
    }

    showCalendarAppointments(formatCalendarDate(calendarSelectedDate));
}

function formatCalendarDate(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function changeMonth(direction) {
    calendarCurrentDate.setMonth(
        calendarCurrentDate.getMonth() + direction
    );

    displayAppointmentCalendar();
}

function showCalendarAppointments(selectedDate) {

    const appointments = JSON.parse(
        localStorage.getItem("hospitalAppointments") || "[]"
    );

    const selectedAppointments = appointments.filter(
        appointment => appointment.date === selectedDate
    );

    const container = document.getElementById("calendarAppointments");
    container.innerHTML = "";

    const heading = document.createElement("h4");
    heading.textContent =
    "Appointments on " + selectedDate +
    " (" + selectedAppointments.length + ")";
    container.appendChild(heading);

    if (selectedAppointments.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No appointments on this date.";
        container.appendChild(message);
        return;
    }

    selectedAppointments.forEach(appointment => {

        const details = document.createElement("p");

        details.textContent =
            "Patient: " + (appointment.patientName || "N/A") +
            " | Doctor: " + (appointment.doctorName || "N/A") +
            " | Time: " + (appointment.time || "N/A") +
            " | Status: " + (appointment.status || "Pending");

        container.appendChild(details);
    });
}

// Load calendar when page opens
displayAppointmentCalendar();