const searchForm = document.getElementById("searchForm");

const pickupInput = document.getElementById("pickup");
const destinationInput = document.getElementById("destination");
const dateInput = document.getElementById("date");
const timeInput = document.getElementById("time");

const ridesContainer = document.getElementById("ridesContainer");
const noRidesMessage = document.getElementById("noRidesMessage");
const searchError = document.getElementById("searchError");

searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    ridesContainer.innerHTML = "";
    noRidesMessage.style.display = "none";
    searchError.style.display = "none";

    try {
        const allRides = CampusRideData.read("rides");

        if (!Array.isArray(allRides)) {
            throw new Error("Invalid rides data");
        }

        const pickup = pickupInput.value.trim().toLowerCase();
        const destination = destinationInput.value.trim().toLowerCase();
        const date = dateInput.value;
        const time = timeInput.value;

        const matchingRides = allRides.filter(ride =>
            ride.status === "Open" &&
            ride.availableSeats > 0 &&
            new Date(`${ride.date}T${ride.time || "00:00"}`) > new Date() &&
            ride.pickup.toLowerCase().includes(pickup) &&
            ride.destination.toLowerCase().includes(destination) &&
            ride.date === date &&
            (!time || ride.time === time)
        );

        noRidesMessage.style.display =
            matchingRides.length === 0 ? "block" : "none";

        matchingRides.forEach(ride => {
            const rideCard = document.createElement("div");
            rideCard.className = "ride-card";

            const rideInfo = document.createElement("div");

            const route = document.createElement("h3");
            route.textContent = `${ride.pickup} → ${ride.destination}`;

            const dateInfo = document.createElement("p");
            dateInfo.textContent = `Date: ${ride.date}`;

            const timeInfo = document.createElement("p");
            timeInfo.textContent = `Time: ${ride.time}`;

            const seats = document.createElement("p");
            seats.textContent = `Available Seats: ${ride.availableSeats}`;

            const price = document.createElement("p");
            price.textContent = `${ride.costPerSeatJOD} JOD / seat`;

            const detailsLink = document.createElement("a");
            detailsLink.href = `ride-details.html?rideId=${encodeURIComponent(ride.id)}`;
            detailsLink.textContent = "View Details";

            rideInfo.append(route, dateInfo, timeInfo, seats, price);
            rideCard.append(rideInfo, detailsLink);

            ridesContainer.appendChild(rideCard);
        });

    } catch (error) {
        ridesContainer.innerHTML = "";
        noRidesMessage.style.display = "none";
        searchError.style.display = "block";
    }
});