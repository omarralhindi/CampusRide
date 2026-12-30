
// Login// Login
let loginForm = document.getElementById("loginForm");

if (loginForm) {
    sessionStorage.removeItem("campusride_userId");

    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        let email = document.getElementById("email").value;
        let password = document.getElementById("password").value;

        if (email == "admin@ju.edu.jo" && password == "admin123") {
            sessionStorage.setItem("campusride_userId", "A1");
            window.location.href = "admin.html";
        }
        else if (email == "student@ju.edu.jo" && password == "test123") {
            sessionStorage.setItem("campusride_userId", "U1");
            window.location.href = "search-rides.html";
        }
        else if (email == "driver@ju.edu.jo" && password == "driver123") {
            sessionStorage.setItem("campusride_userId", "U2");
            window.location.href = "search-rides.html";
        }
        else {
            alert("Invalid email or password");
        }
    });
}
// Sign Up
let signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", function(event) {
        event.preventDefault();

        let email = document.getElementById("email").value;
        let password = document.getElementById("password").value;
        let confirmPassword = document.getElementById("confirmPassword").value;

        if (!email.endsWith("@ju.edu.jo")) {
            alert("Please enter a university email");
        }
        else if (password != confirmPassword) {
            alert("Passwords do not match");
        }
        else {
            alert("Sign up validation successful");
            window.location.href = "index.html";
        }
    });
}
let showPassword = document.getElementById("showPassword");

if (showPassword) {
    showPassword.addEventListener("change", function() {
        let password = document.getElementById("password");

        if (showPassword.checked) {
            password.type = "text";
        }
        else {
            password.type = "password";
        }
    });
}