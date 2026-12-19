
let appointments = JSON.parse(
    localStorage.getItem("hospitalAppointments")
) || [];

const form = document.getElementById("appointmentForm");
const table = document.getElementById("appointmentTable");
const search = document.getElementById("searchAppointment");

function saveAppointments() {
    localStorage.setItem(
        "hospitalAppointments",
        JSON.stringify(appointments)
    );
}

function displayAppointments() {
    table.innerHTML = "";

    const keyword = search.value.toLowerCase();

    appointments.forEach(function(a) {
        if (
            !a.patient.toLowerCase().includes(keyword) &&
            !a.doctor.toLowerCase().includes(keyword)
        ) {
            return;
        }

        const row = document.createElement("tr");

        const values = [
            a.id,
            a.patient,
            a.doctor,
            a.date,
            a.time,
            a.reason,
            a.status
        ];

        values.forEach(function(value, index) {
            const cell = document.createElement("td");
            cell.textContent = value;

            if (index === 6) {
                cell.className =
                    a.status === "Cancelled"
                    ? "cancelled" : "scheduled";
            }

            row.appendChild(cell);
        });

        const action = document.createElement("td");

        if (a.status === "Scheduled") {
            const button = document.createElement("button");

            button.textContent = "Cancel";
            button.className = "cancel-btn";

            button.addEventListener("click", function() {
                cancelAppointment(a.id);
            });

            action.appendChild(button);
        } else {
            action.textContent = "No Action";
        }

        row.appendChild(action);
        table.appendChild(row);
    });
}

form.addEventListener("submit", function(e) {
    e.preventDefault();

    const patient = document.getElementById("patientName").value.trim();
    const doctor = document.getElementById("doctorName").value.trim();
    const date = document.getElementById("appointmentDate").value;
    const time = document.getElementById("appointmentTime").value;
    const reason = document.getElementById("reason").value.trim();

    const appointmentDateTime = new Date(date + "T" + time);

    if (appointmentDateTime <= new Date()) {
        alert("Please select a future appointment date and time.");
        return;
    }

    const conflict = appointments.some(function(a) {
        return a.doctor.toLowerCase() === doctor.toLowerCase()
            && a.date === date
            && a.time === time
            && a.status === "Scheduled";
    });

    if (conflict) {
        alert("This doctor already has an appointment at this time.");
        return;
    }

    const appointment = {
        id: "APT" + Date.now(),
        patient: patient,
        doctor: doctor,
        date: date,
        time: time,
        reason: reason,
        status: "Scheduled"
    };

    appointments.push(appointment);

    saveAppointments();
    displayAppointments();
    form.reset();

    alert("Appointment booked successfully!");
});

function cancelAppointment(id) {
    if (!confirm("Are you sure you want to cancel this appointment?")) {
        return;
    }

    appointments = appointments.map(function(a) {
        if (a.id === id) {
            return {...a, status: "Cancelled"};
        }
        return a;
    });

    saveAppointments();
    displayAppointments();
}

search.addEventListener("input", displayAppointments);

displayAppointments();
