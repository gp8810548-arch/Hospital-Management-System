
document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "patients";

    // Read patient records
    function getPatients() {
        try {
            const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error("Unable to load patients:", error);
            return [];
        }
    }

    // Get selected patient ID from URL
    const params = new URLSearchParams(window.location.search);
    const patientId = params.get("id");

    const patients = getPatients();

    const patient = patients.find(function (item) {
        return item.id === patientId;
    });

    // Display a field safely
    function setText(elementId, value) {
        const element = document.getElementById(elementId);

        if (element) {
            element.textContent = value || "Not provided";
        }
    }

    // Handle missing patient
    if (!patient) {

        setText("profileName", "Patient Not Found");
        setText("profileId", "Patient ID: Not available");

        setText(
            "profileMessage",
            "Please select a patient from the patient directory."
        );

        const editButton = document.getElementById("editProfileButton");

        if (editButton) {
            editButton.style.display = "none";
        }

        return;
    }

    // Display patient information
    setText("profileName", patient.name);
    setText("profileId", "Patient ID: " + patient.id);

    setText("profileAge", patient.age);
    setText("profileGender", patient.gender);
    setText("profileDob", patient.dob);
    setText("profileBloodGroup", patient.bloodGroup);
    setText("profileRegistration", patient.registration);

    setText("profilePhone", patient.phone);
    setText("profileEmail", patient.email);
    setText("profileAddress", patient.address);

    setText("profileEmergencyName", patient.emergencyName);
    setText("profileEmergencyPhone", patient.emergencyPhone);
    setText("profileRelationship", patient.relationship);

    // Display first letter of patient's name
    const avatar = document.getElementById("patientAvatar");

    if (avatar && patient.name) {
        avatar.textContent = patient.name.charAt(0).toUpperCase();
    }

    // Connect edit button
    const editButton = document.getElementById("editProfileButton");

    if (editButton) {
        editButton.href =
            "add-patient.html?edit=" + encodeURIComponent(patient.id);
    }

});
