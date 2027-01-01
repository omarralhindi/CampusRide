// Login
let loginForm = document.getElementById("loginForm");

if (loginForm) {
    sessionStorage.removeItem("campusride_userId");

    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        let email = document.getElementById("email").value.trim().toLowerCase();
        let password = document.getElementById("password").value;
        let users = CampusRideData.read("users");

        let user = users.find(u => u.email.toLowerCase() == email);

        if (!user) {
            alert("Invalid email or password");
            return;
        }

        let validPassword = false;

        if (user.passwordHash) {
            validPassword = user.passwordHash == await hashPassword(password);
        }
        else {
            if (user.id == "A1" && password == "admin123") {
                validPassword = true;
            }
            else if (user.id == "U1" && password == "test123") {
                validPassword = true;
            }
            else if (user.id == "U2" && password == "driver123") {
                validPassword = true;
            }
        }

        if (!validPassword) {
            alert("Invalid email or password");
            return;
        }

        if (user.status == "Suspended") {
            alert("Your account is suspended");
            return;
        }

        sessionStorage.setItem("campusride_userId", user.id);

        if (user.role == "admin") {
            window.location.href = "admin.html";
        }
        else {
            window.location.href = "search-rides.html";
        }
    });
}

// Sign Up
let signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        let name = document.getElementById("fullName").value.trim();
        let studentId = document.getElementById("studentId").value.trim();
        let email = document.getElementById("email").value.trim().toLowerCase();
        let password = document.getElementById("password").value;
        let confirmPassword = document.getElementById("confirmPassword").value;

        let users = CampusRideData.read("users");

        if (name == "" || !/^[0-9]{7}$/.test(studentId)) {
            alert("Please enter valid information");
            return;
        }

        if (!email.endsWith("@ju.edu.jo")) {
            alert("Please enter a university email");
            return;
        }

        if (password.length < 6) {
            alert("Password must be at least 6 characters");
            return;
        }

        if (password != confirmPassword) {
            alert("Passwords do not match");
            return;
        }

        for (let user of users) {
            if (user.email.toLowerCase() == email) {
                alert("Email already exists");
                return;
            }

            if (user.studentId == studentId) {
                alert("Student ID already exists");
                return;
            }
        }

        let newUser = {
            id: CampusRideData.newId(),
            name: name,
            studentId: studentId,
            email: email,
            phone: "",
            passwordHash: await hashPassword(password),
            role: "student",
            status: "Active"
        };

        users.push(newUser);
        CampusRideData.save("users", users);

        alert("Account created successfully");
        window.location.href = "index.html";
    });
}

async function hashPassword(password) {
    let data = new TextEncoder().encode(password);
    let hash = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hash)).join("-");
}
let showPassword = document.getElementById("showPassword");

if (showPassword) {
    showPassword.addEventListener("change", function () {
        let password = document.getElementById("password");

        if (showPassword.checked) {
            password.type = "text";
        }
        else {
            password.type = "password";
        }
    });
}

// Profile
let profileForm = document.getElementById("profileForm");

if (profileForm) {
    let userId = sessionStorage.getItem("campusride_userId");
    let users = CampusRideData.read("users");
    let user = users.find(u => u.id == userId);

    if (!user || user.status == "Suspended") {
        window.location.href = "index.html";
    }
    else {
        document.getElementById("fullName").value = user.name;
        document.getElementById("email").value = user.email;
        document.getElementById("phone").value = user.phone || "";
        document.getElementById("studentId").value = user.studentId || "";
        profileForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            let name = document.getElementById("fullName").value.trim();
            let phone = document.getElementById("phone").value.trim();

            if (name == "") {
                alert("Please enter your full name");
                return;
            }

            if (phone != "" && !/^07[0-9]{8}$/.test(phone)) {
                alert("Please enter a valid phone number");
                return;
            }

            let currentPassword = document.getElementById("currentPassword").value;
            let newPassword = document.getElementById("newPassword").value;

            if (currentPassword != "" || newPassword != "") {

                if (currentPassword == "" || newPassword == "") {
                    alert("Please enter both passwords");
                    return;
                }

                let validPassword = false;

                if (user.passwordHash) {
                    validPassword = user.passwordHash == await hashPassword(currentPassword);
                }
                else if (user.id == "U1" && currentPassword == "test123") {
                    validPassword = true;
                }
                else if (user.id == "U2" && currentPassword == "driver123") {
                    validPassword = true;
                }

                if (!validPassword) {
                    alert("Current password is incorrect");
                    return;
                }

                if (newPassword.length < 6) {
                    alert("New password must be at least 6 characters");
                    return;
                }

                user.passwordHash = await hashPassword(newPassword);

                document.getElementById("currentPassword").value = "";
                document.getElementById("newPassword").value = "";
            }

            user.name = name;
            user.phone = phone;

            CampusRideData.save("users", users);

            alert("Profile updated successfully");
        });
    }
}
// Admin - Manage Users
let adminUsers = document.getElementById("adminUsers");

if (adminUsers) {
    let userId = sessionStorage.getItem("campusride_userId");
    let users = CampusRideData.read("users");
    let admin = users.find(u => u.id == userId);

    if (!admin || admin.role != "admin" || admin.status != "Active") {
        window.location.href = "index.html";
    }
    else {
        function displayUsers() {
            adminUsers.innerHTML = "";

            for (let user of users) {
                if (user.role == "admin") {
                    continue;
                }

                let card = document.createElement("div");
                card.className = "ride-card";

                card.innerHTML = `
                    <div>
                        <h3></h3>
                        <p></p>
                        <p></p>
                    </div>
                    <div>
                        <p></p>
                        <button type="button" class="cancel-btn"></button>
                    </div>
                `;

                let fields = card.querySelectorAll("p");
                card.querySelector("h3").textContent = user.name;
                fields[0].textContent = user.email;
                fields[1].textContent = "Status: " + user.status;
                fields[2].textContent = user.role;

                let button = card.querySelector("button");

                button.textContent = user.status == "Active"
                    ? "Suspend Account"
                    : "Reactivate Account";

                button.addEventListener("click", function () {
                    if (user.status == "Active") {
                        user.status = "Suspended";
                    }
                    else {
                        user.status = "Active";
                    }

                    CampusRideData.save("users", users);
                    displayUsers();
                });

                adminUsers.appendChild(card);
            }
        }

        displayUsers();
    }
}

// Admin - Manage Rides
let adminRides = document.getElementById("adminRides");

if (adminRides) {
    let userId = sessionStorage.getItem("campusride_userId");
    let users = CampusRideData.read("users");
    let admin = users.find(u => u.id == userId);

    if (admin && admin.role == "admin" && admin.status == "Active") {

        function displayRides() {
            let rides = CampusRideData.read("rides");

            adminRides.innerHTML = "";

            for (let ride of rides) {
                let card = document.createElement("div");
                card.className = "ride-card";

                card.innerHTML = `
                    <div>
                        <h3></h3>
                        <p class="route"></p>
                        <p class="status"></p>
                    </div>
                    <div>
                        <p class="price"></p>
                        <button type="button" class="cancel-btn">
                            Remove Ride
                        </button>
                    </div>
                `;

                card.querySelector("h3").textContent =
                    "Ride #" + ride.id;

                card.querySelector(".route").textContent =
                    ride.pickup + " → " + ride.destination;

                card.querySelector(".status").textContent =
                    "Status: " + ride.status;

                card.querySelector(".price").textContent =
                    ride.costPerSeatJOD + " JOD / seat";

                let button = card.querySelector("button");

                if (ride.status == "Cancelled") {
                    button.textContent = "Ride Removed";
                    button.disabled = true;
                }

                button.addEventListener("click", function () {
                    if (confirm("Are you sure you want to remove this ride?")) {
                        ride.status = "Cancelled";
                        CampusRideData.save("rides", rides);
                        displayRides();
                    }
                });

                adminRides.appendChild(card);
            }
        }

        displayRides();
    }
}

// Admin - Manage Reports
let adminReports = document.getElementById("adminReports");

if (adminReports) {
    let userId = sessionStorage.getItem("campusride_userId");
    let users = CampusRideData.read("users");
    let admin = users.find(u => u.id == userId);

    if (!admin || admin.role != "admin" || admin.status != "Active") {
        window.location.href = "index.html";
    }
    else {
        function displayReports() {
            let reports = CampusRideData.read("reports");
            adminReports.innerHTML = "";

            if (reports.length == 0) {
                adminReports.textContent = "No reports found.";
                return;
            }

            for (let report of reports) {
                let card = document.createElement("div");
                card.className = "ride-card";

                card.innerHTML = `
                    <div>
                        <h3 class="reportTitle"></h3>
                        <p class="reason"></p>
                        <p class="status"></p>
                    </div>
                    <div>
                        <button type="button">
                            Mark as Reviewed
                        </button>
                    </div>
                `;

                card.querySelector(".reportTitle").textContent =
                    "Report #" + report.id;

                card.querySelector(".reason").textContent =
                    "Reason: " + report.reason;

                card.querySelector(".status").textContent =
                    "Status: " + report.status;

                let button = card.querySelector("button");

                if (report.status == "Reviewed") {
                    button.textContent = "Reviewed";
                    button.disabled = true;
                }

                button.addEventListener("click", function () {
                    report.status = "Reviewed";
                    CampusRideData.save("reports", reports);
                    displayReports();
                });

                adminReports.appendChild(card);
            }
        }

        displayReports();
    }
}