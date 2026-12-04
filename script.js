const complaintForm = document.getElementById("complaintForm");
const trackButton = document.getElementById("trackButton");

let complaints = JSON.parse(
    localStorage.getItem("civicCareComplaints") || "[]"
);

// Generate a unique complaint ID
function generateComplaintId() {
    return "CC" + Date.now().toString().slice(-8);
}

// Save complaints
function saveComplaints() {
    localStorage.setItem(
        "civicCareComplaints",
        JSON.stringify(complaints)
    );
}

// Submit complaint
complaintForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("citizenName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const category = document.getElementById("category").value;
    const location = document.getElementById("location").value.trim();
    const description = document.getElementById("description").value.trim();
    const photoInput = document.getElementById("photo");

    if (!name || !phone || !category || !location || !description) {
        alert("Please fill in all required fields.");
        return;
    }

    const photo = photoInput.files[0];
    let photoDataUrl = "";

if (photo) {
    photoDataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(photo);
    });
}

    if (photo && !photo.type.startsWith("image/")) {
        alert("Please upload a valid image.");
        return;
    }

    if (photo && photo.size > 1024 * 1024) {
        alert("Please upload an image smaller than 1 MB.");
        return;
    }

    const complaint = {
        id: generateComplaintId(),
        name: name,
        phone: phone,
        category: category,
        location: location,
        description: description,
        photoName: photo ? photo.name : "No photograph",
photoDataUrl: photoDataUrl,
latitude: document.getElementById("latitude").value,
longitude: document.getElementById("longitude").value,
status: "Submitted",
        date: new Date().toLocaleString()
    };

    complaints.push(complaint);
    saveComplaints();

    alert(
        "Complaint submitted successfully!\nYour Complaint ID: " +
        complaint.id
    );

    complaintForm.reset();
    if (sessionStorage.getItem("civicAdminLoggedIn") === "true") {
    displayAdminComplaints();
}
});

// Track complaint
trackButton.addEventListener("click", function() {
    const enteredId = document.getElementById("trackId")
        .value.trim().toUpperCase();

    const result = document.getElementById("trackResult");

    if (!enteredId) {
        result.textContent = "Please enter your complaint ID.";
        return;
    }

    const complaint = complaints.find(
        item => item.id === enteredId
    );

    result.replaceChildren();

    if (complaint) {
        const heading = document.createElement("h3");
        heading.textContent = "Complaint Found";

        const details = document.createElement("p");
        details.textContent =
            "Complaint ID: " + complaint.id +
            " | Category: " + complaint.category +
            " | Status: " + complaint.status;

        result.append(heading, details);
    } else {
        result.textContent = "Complaint not found. Please check your ID.";
    }
});

// Create admin dashboard
const adminSection = document.createElement("section");
adminSection.id = "admin";
adminSection.className = "about";

const adminHeading = document.createElement("h2");
adminHeading.textContent = "Admin Dashboard";

const adminDescription = document.createElement("p");
adminDescription.textContent =
    "View submitted complaints and update their status.";

const adminList = document.createElement("div");
adminList.id = "adminList";

adminSection.append(adminHeading, adminDescription, adminList);

document.querySelector("footer").before(adminSection);

// Add admin link to navigation
const navLinks = document.querySelector(".nav-links");
const adminLink = document.createElement("li");
const adminAnchor = document.createElement("a");

adminAnchor.href = "#admin";
adminAnchor.textContent = "Admin";
adminLink.appendChild(adminAnchor);
navLinks.appendChild(adminLink);

// Display complaints in admin dashboard
function displayAdminComplaints() {
    if (sessionStorage.getItem("civicAdminLoggedIn") !== "true") {
        adminList.replaceChildren();
        return;
    }
    adminList.replaceChildren();
    const logoutButton = document.createElement("button");
logoutButton.textContent = "Admin Logout";
logoutButton.type = "button";

logoutButton.addEventListener("click", function() {
    sessionStorage.removeItem("civicAdminLoggedIn");
    alert("You have logged out successfully!");
    window.location.reload();
});

adminList.appendChild(logoutButton);

    if (complaints.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No complaints submitted yet.";
        adminList.appendChild(message);
        return;
    }

    complaints.forEach(function(complaint) {
        const card = document.createElement("div");
        card.className = "visit-box";

        const title = document.createElement("h3");
        title.textContent = complaint.id;

        const details = document.createElement("p");
        details.textContent =
            "Category: " + complaint.category +
            " | Location: " + complaint.location +
            " | Status: " + complaint.status;

        const description = document.createElement("p");
        description.textContent = complaint.description;

        const date = document.createElement("p");
        date.textContent = "Submitted: " + complaint.date;

        const select = document.createElement("select");

        ["Submitted", "Under Review", "In Progress", "Resolved"]
            .forEach(function(status) {
                const option = document.createElement("option");
                option.value = status;
                option.textContent = status;
                select.appendChild(option);
            });

        select.value = complaint.status;

        select.addEventListener("change", function() {
            complaint.status = select.value;
            saveComplaints();
            displayAdminComplaints();
        });

        if (complaint.photoDataUrl) {
    const image = document.createElement("img");

    image.src = complaint.photoDataUrl;
    image.alt = "Complaint photograph";
    image.style.width = "200px";
    image.style.maxWidth = "100%";
    image.style.borderRadius = "10px";
    image.style.margin = "10px 0";

    card.appendChild(image);
}

const locationInfo = document.createElement("p");

locationInfo.textContent =
    complaint.latitude && complaint.longitude
    ? "GPS: " + complaint.latitude + ", " + complaint.longitude
    : "GPS location not provided";

card.append(title, details, description, date, locationInfo, select);
        adminList.appendChild(card);
    });
}

// Load saved complaints when website opens
displayAdminComplaints();
// CivicCare Demo Admin Login
const adminPassword = "CivicCare@123";
let adminLoggedIn = sessionStorage.getItem("civicAdminLoggedIn") === "true";

function adminLogin() {
    const password = prompt("Enter Admin Password:");

    if (password === adminPassword) {
        adminLoggedIn = true;
        sessionStorage.setItem("civicAdminLoggedIn", "true");
        alert("Admin Login Successful!");
        displayAdminComplaints();
    } else {
        alert("Incorrect Password!");
    }
}

console.log("CivicCare website is running successfully!");
// GPS LOCATION DETECTION

const locationButton = document.getElementById("locationButton");

locationButton.addEventListener("click", function() {

    const message = document.getElementById("locationMessage");

    if (!navigator.geolocation) {
        message.textContent = "GPS is not supported by this browser.";
        return;
    }

    message.textContent = "Detecting your location...";

    navigator.geolocation.getCurrentPosition(
        function(position) {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            document.getElementById("latitude").value = latitude;
            document.getElementById("longitude").value = longitude;

            message.textContent =
                "Location detected successfully! Latitude: " +
                latitude.toFixed(5) +
                ", Longitude: " +
                longitude.toFixed(5);

        },

        function(error) {
            message.textContent =
                "Unable to detect location. Please allow location permission or enter it manually.";
        },

        {
            enableHighAccuracy: true,
            timeout: 15000
        }
    );

});
// PHOTO PREVIEW

const photoInput = document.getElementById("photo");
const photoPreview = document.getElementById("photoPreview");

photoInput.addEventListener("change", function() {

    photoPreview.replaceChildren();

    const file = photoInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image.");
        photoInput.value = "";
        return;
    }

    if (file.size > 1024 * 1024) {
        alert("Please select an image smaller than 1 MB.");
        photoInput.value = "";
        return;
    }

    const image = document.createElement("img");

    image.src = URL.createObjectURL(file);
    image.alt = "Selected complaint photograph";
    image.style.width = "250px";
    image.style.maxWidth = "100%";
    image.style.borderRadius = "10px";
    image.style.marginTop = "15px";

    photoPreview.appendChild(image);

});