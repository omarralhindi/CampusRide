window.CampusRideBookings = {

    // Get the currently logged-in user.
    getCurrentUser() {
        const userId = sessionStorage.getItem("campusride_userId");
        const users = CampusRideData.read("users");

        return users.find(user => user.id === userId);
    },

    // Create a booking request and prevent duplicate bookings.
    request(rideId) {
        const user = this.getCurrentUser();
        const rides = CampusRideData.read("rides");
        const bookings = CampusRideData.read("bookings");

        const ride = rides.find(r => r.id === rideId);

        if (!user || user.role !== "student" || user.status !== "Active") {
            return { ok: false, message: "Please log in as an active student." };
        }

        if (!ride || ride.status !== "Open" || !Number.isInteger(ride.availableSeats) || ride.availableSeats < 1) {
            return { ok: false, message: "Ride is not available." };
        }

        if (!(new Date(ride.date + "T" + ride.time) > new Date())) {
            return { ok: false, message: "This ride has already departed." };
        }

        if (ride.driverId === user.id) {
            return { ok: false, message: "You cannot book your own ride." };
        }

        const existingBooking = bookings.find(b =>
            b.rideId === rideId &&
            b.passengerId === user.id &&
            (b.status === "Pending" || b.status === "Accepted")
        );

        if (existingBooking) {
            return { ok: false, message: "You already booked this ride." };
        }

        const booking = {
            id: CampusRideData.newId(),
            rideId: rideId,
            passengerId: user.id,
            status: "Pending",
            createdAt: new Date().toISOString()
        };

        bookings.push(booking);
        CampusRideData.save("bookings", bookings);

        return {
            ok: true,
            message: "Booking request submitted successfully.",
            booking: booking
        };
    }

};
// Display the passenger's bookings and their statuses.
function renderMyBookings() {
    const container = document.getElementById("bookingsList");

    if (!container) return;

    const user = CampusRideBookings.getCurrentUser();

    if (!user || user.role !== "student" || user.status !== "Active") {
        container.textContent = "Please log in as an active student.";
        return;
    }

    const bookings = CampusRideData.read("bookings");
    const rides = CampusRideData.read("rides");
    const users = CampusRideData.read("users");

    const myBookings = bookings.filter(b =>
        b.passengerId === user.id
    );

    container.innerHTML = "";

    if (myBookings.length === 0) {
        container.textContent = "You have no bookings yet.";
        return;
    }

    myBookings.forEach(booking => {
        const ride = rides.find(r => r.id === booking.rideId);
        const driver = ride
            ? users.find(u => u.id === ride.driverId)
            : null;

        const card = document.createElement("div");
        card.className = "ride-card";

        card.innerHTML = `
            <div>
                <h3></h3>
                <p class="booking-route"></p>
                <p class="booking-date"></p>
                <p class="booking-status"></p>
            </div>
            <div>
                <p class="booking-price"></p>
            </div>
        `;

        card.querySelector("h3").textContent =
            driver ? driver.name : "Unknown driver";

        card.querySelector(".booking-route").textContent =
            ride ? ride.pickup + " → " + ride.destination : "Ride unavailable";

        card.querySelector(".booking-date").textContent =
            ride ? ride.date + " - " + ride.time : "";

        card.querySelector(".booking-status").textContent =
            "Status: " + booking.status;

        card.querySelector(".booking-price").textContent =
            ride ? ride.costPerSeatJOD + " JOD / seat" : "";

        // Show the cancellation button for eligible bookings.
        if (ride && ride.status === "Open" &&
            new Date(ride.date + "T" + ride.time) > new Date() &&
            (booking.status === "Pending" || booking.status === "Accepted")) {

            const cancelButton = document.createElement("button");

            cancelButton.type = "button";
            cancelButton.className = "cancel-btn";
            cancelButton.textContent = "Cancel Booking";

            cancelButton.addEventListener("click", function () {
                if (!confirm("Are you sure you want to cancel?")) return;

                const result = CampusRideBookings.cancel(booking.id);

                alert(result.message);
                renderMyBookings();
            });

            card.querySelector(".booking-price").parentElement.appendChild(cancelButton);
        }
        // Allow eligible passengers to review completed rides.
        if (ride && ride.status === "Completed" &&
            booking.status === "Accepted") {

            const reviews = CampusRideData.read("reviews");

            const alreadyReviewed = reviews.some(r =>
                r.rideId === ride.id && r.studentId === user.id
            );

            const actions = card.querySelector(".booking-price").parentElement;

            if (!alreadyReviewed) {
                const reviewLink = document.createElement("a");

                reviewLink.textContent = "Submit Review";
                reviewLink.href = "submit-review.html?rideId=" +
                    encodeURIComponent(ride.id);

                actions.appendChild(reviewLink);
            } else {
                const message = document.createElement("p");
                message.textContent = "Review submitted.";
                actions.appendChild(message);
            }
        }
        container.appendChild(card);
    });
}

renderMyBookings();

// Process booking decisions and update available seats.
CampusRideBookings.decide = function (bookingId, decision) {
    const user = this.getCurrentUser();
    const bookings = CampusRideData.read("bookings");
    const rides = CampusRideData.read("rides");

    if (!user || user.role !== "student" || user.status !== "Active") {
        return { ok: false, message: "Unauthorized user." };
    }

    if (decision !== "Accepted" && decision !== "Rejected") {
        return { ok: false, message: "Invalid decision." };
    }

    const booking = bookings.find(b => b.id === bookingId);

    if (!booking || booking.status !== "Pending") {
        return { ok: false, message: "Invalid booking request." };
    }

    const ride = rides.find(r => r.id === booking.rideId);

    if (!ride || ride.driverId !== user.id) {
        return { ok: false, message: "You do not own this ride." };
    }

    const departure = new Date(ride.date + "T" + ride.time);

    if (ride.status !== "Open" || !(departure > new Date())) {
        return { ok: false, message: "Ride is no longer available." };
    }

    if (decision === "Accepted") {
        if (!Number.isInteger(ride.availableSeats) || ride.availableSeats < 1) {
            return { ok: false, message: "No available seats." };
        }

        ride.availableSeats -= 1;
        CampusRideData.save("rides", rides);
    }

    booking.status = decision;
    CampusRideData.save("bookings", bookings);

    return {
        ok: true,
        message: "Booking " + decision.toLowerCase() + " successfully.",
        booking: booking
    };
};
// Accept a pending booking request.
CampusRideBookings.accept = function (bookingId) {
    return this.decide(bookingId, "Accepted");
};
// Reject a pending booking request.
CampusRideBookings.reject = function (bookingId) {
    return this.decide(bookingId, "Rejected");
};
// Display booking requests for the driver's own rides.
function renderBookingRequests() {
    const container = document.getElementById("bookingRequests");

    if (!container) return;

    const user = CampusRideBookings.getCurrentUser();

    if (!user || user.role !== "student" || user.status !== "Active") {
        container.textContent = "Unauthorized user.";
        return;
    }

    const rides = CampusRideData.read("rides");
    const bookings = CampusRideData.read("bookings");
    const users = CampusRideData.read("users");

    const myRides = rides.filter(r => r.driverId === user.id);

    const requests = bookings.filter(b =>
        myRides.some(r => r.id === b.rideId)
    );

    container.innerHTML = "";

    if (requests.length === 0) {
        container.textContent = "No booking requests yet.";
        return;
    }

    requests.forEach(booking => {
        const ride = myRides.find(r => r.id === booking.rideId);
        const passenger = users.find(u => u.id === booking.passengerId);

        const card = document.createElement("div");
        card.className = "ride-card";

        card.innerHTML = `
            <div>
                <h3></h3>
                <p class="request-route"></p>
                <p class="request-seats"></p>
                <p class="request-status"></p>
            </div>
            <div class="request-buttons"></div>
        `;

        card.querySelector("h3").textContent =
            passenger ? passenger.name : "Unknown student";

        card.querySelector(".request-route").textContent =
            ride.pickup + " → " + ride.destination;

        card.querySelector(".request-seats").textContent =
            "Available seats: " + ride.availableSeats;

        card.querySelector(".request-status").textContent =
            "Status: " + booking.status;

        if (booking.status === "Pending" &&
            ride.status === "Open" &&
            new Date(ride.date + "T" + ride.time) > new Date()) {

            const actions = card.querySelector(".request-buttons");

            actions.innerHTML = `
                <button type="button">Accept</button>
                <button type="button" class="cancel-btn">Reject</button>
            `;

            const buttons = actions.querySelectorAll("button");

            buttons[0].disabled = ride.availableSeats < 1;

            buttons[0].addEventListener("click", function () {
                const result = CampusRideBookings.accept(booking.id);
                alert(result.message);

                if (result.ok) window.location.reload();
            });

            buttons[1].addEventListener("click", function () {
                const result = CampusRideBookings.reject(booking.id);
                alert(result.message);

                if (result.ok) window.location.reload();
            });
        }

        container.appendChild(card);
    });
}

renderBookingRequests();
// Cancel a booking and restore the seat if necessary.
CampusRideBookings.cancel = function (bookingId) {
    const user = this.getCurrentUser();
    const bookings = CampusRideData.read("bookings");
    const rides = CampusRideData.read("rides");

    if (!user || user.role !== "student" || user.status !== "Active") {
        return { ok: false, message: "Unauthorized user." };
    }

    const booking = bookings.find(b => b.id === bookingId);

    if (!booking || booking.passengerId !== user.id) {
        return { ok: false, message: "Booking not found." };
    }

    if (booking.status !== "Pending" && booking.status !== "Accepted") {
        return { ok: false, message: "This booking cannot be cancelled." };
    }

    const ride = rides.find(r => r.id === booking.rideId);

    if (!ride || ride.status !== "Open" ||
        !(new Date(ride.date + "T" + ride.time) > new Date())) {
        return { ok: false, message: "Cancellation is unavailable." };
    }

    if (booking.status === "Accepted") {
        if (!Number.isInteger(ride.availableSeats) ||
            ride.availableSeats < 0 ||
            ride.availableSeats >= ride.totalSeats) {
            return { ok: false, message: "Invalid seat count." };
        }

        ride.availableSeats += 1;
        CampusRideData.save("rides", rides);
    }

    booking.status = "Cancelled";
    CampusRideData.save("bookings", bookings);

    return { ok: true, message: "Booking cancelled successfully." };
};