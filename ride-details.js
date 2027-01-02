
const rideDetailsContainer = document.getElementById("rideDetailsContainer");
const rideError = document.getElementById("rideError");
const rideActions = document.getElementById("rideActions");

const params = new URLSearchParams(window.location.search);
const rideId = params.get("rideId");

function showRideDetails() {
    try {
        const rides = CampusRideData.read("rides");
        const users = CampusRideData.read("users");
        const vehicles = CampusRideData.read("vehicles");

        const ride = rides.find(item => item.id === rideId);

        if (!ride) {
            rideDetailsContainer.style.display = "none";
            rideActions.style.display = "none";
            rideError.style.display = "block";
            return;
        }

        const driver = users.find(user => user.id === ride.driverId);
        const vehicle = vehicles.find(item => item.id === ride.vehicleId);
 
        const reviews = CampusRideData.read("reviews");

const rideReviews = reviews.filter(
    review => review.rideId === rideId
);

const averageRating = rideReviews.length
    ? (rideReviews.reduce((sum, review) => sum + Number(review.rating), 0) / rideReviews.length).toFixed(1)
    : "No ratings yet"; 
    
        const rideDateTime = new Date(`${ride.date}T${ride.time || "00:00"}`);
        const isAvailable =
            ride.status === "Open" &&
            ride.availableSeats > 0 &&
            rideDateTime > new Date();

        rideDetailsContainer.innerHTML = `
            <h2>${ride.pickup} → ${ride.destination}</h2>
            <p><strong>Driver:</strong> ${driver ? driver.name : "Unknown"}</p>
            <p><strong>Vehicle:</strong> ${vehicle ? vehicle.description : "Not available"}</p>
            <p><strong>Date:</strong> ${ride.date}</p>
            <p><strong>Time:</strong> ${ride.time}</p>
            <p><strong>Available Seats:</strong> ${ride.availableSeats}</p>
            <p><strong>Price per Seat:</strong> ${ride.costPerSeatJOD} JOD</p>
            <p><strong>Status:</strong> ${ride.status}</p>
            <p><strong>Average Rating:</strong> ${averageRating}</p>
        `;

    const bookRideButton = document.getElementById("bookRideButton");

if (!isAvailable) {
    bookRideButton.disabled = true;
    rideError.textContent = "This ride is no longer available for booking.";
    rideError.style.display = "block";
} else {
    bookRideButton.disabled = false;
}

        document.getElementById("viewReviewsLink").href =
            `view-reviews.html?rideId=${ride.id}`;

        document.getElementById("reportRideLink").href =
            `submit-report.html?type=Ride&targetId=${ride.id}`;

    } catch (error) {
        rideDetailsContainer.style.display = "none";
        rideActions.style.display = "none";
        rideError.textContent = "Something went wrong while loading ride details.";
        rideError.style.display = "block";
    }
}

showRideDetails();
