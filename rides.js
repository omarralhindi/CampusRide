
document.addEventListener("DOMContentLoaded", function () {
    const currentUserId = sessionStorage.getItem("campusride_userId");
    const users = CampusRideData.read("users");
    const currentUser = users.find(user => user.id === currentUserId);

    if (!currentUser || currentUser.status !== "Active") {
        alert("Please log in with an active account.");
        window.location.href = "index.html";
        return;
    }

    const vehicleSelect = document.getElementById("vehicle");
    const createRideForm = document.getElementById("createRideForm");

    if (vehicleSelect && createRideForm) {
        const vehicles = CampusRideData.read("vehicles");
        const myVehicles = vehicles.filter(vehicle =>
            vehicle.driverId === currentUserId
        );

        myVehicles.forEach(vehicle => {
            const option = document.createElement("option");
            option.value = vehicle.id;
            option.textContent =
                vehicle.description + " - " +
                vehicle.plateInfo + " (" +
                vehicle.capacity + " seats)";
            vehicleSelect.appendChild(option);
        });

        if (myVehicles.length === 0) {
            alert("You must add a vehicle before publishing a ride.");
        }

        createRideForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const pickup = document.getElementById("pickup").value.trim();
            const destination = document.getElementById("destination").value.trim();
            const date = document.getElementById("date").value;
            const time = document.getElementById("time").value;
            const vehicleId = vehicleSelect.value;
            const seats = Number(document.getElementById("seats").value);
            const cost = Number(document.getElementById("cost").value);

            const selectedVehicle = myVehicles.find(vehicle =>
                vehicle.id === vehicleId
            );

            if (!selectedVehicle) {
                alert("Please select one of your vehicles.");
                return;
            }

            const university = "university of jordan";

            if (
                pickup.toLowerCase() !== university &&
                destination.toLowerCase() !== university
            ) {
                alert("Pickup or destination must be University of Jordan.");
                return;
            }

            if (pickup.toLowerCase() === destination.toLowerCase()) {
                alert("Pickup and destination cannot be the same.");
                return;
            }

            const departureDateTime = new Date(date + "T" + time);

            if (
                isNaN(departureDateTime.getTime()) ||
                departureDateTime <= new Date()
            ) {
                alert("Please choose a future date and time.");
                return;
            }

            if (
                !Number.isInteger(seats) ||
                seats < 1 ||
                seats > selectedVehicle.capacity
            ) {
                alert("Seats must be a positive number within vehicle capacity.");
                return;
            }

            if (!Number.isFinite(cost) || cost < 0) {
                alert("Cost cannot be negative.");
                return;
            }

            const rides = CampusRideData.read("rides");

            const newRide = {
                id: CampusRideData.newId(),
                driverId: currentUserId,
                vehicleId: selectedVehicle.id,
                pickup: pickup,
                destination: destination,
                date: date,
                time: time,
                totalSeats: seats,
                availableSeats: seats,
                costPerSeatJOD: cost,
                status: "Open"
            };

            rides.push(newRide);
            CampusRideData.save("rides", rides);

            alert("Your ride has been published successfully!");
            createRideForm.reset();
        });
    }

    const ridesContainer = document.getElementById("myRidesContainer");

    if (!ridesContainer) return;

    const rides = CampusRideData.read("rides");
    const myRides = rides.filter(ride =>
        ride.driverId === currentUserId
    );

    if (myRides.length === 0) {
        ridesContainer.textContent = "You have not published any rides yet.";
        return;
    }

    myRides.forEach(ride => {
        const card = document.createElement("div");
        card.className = "ride-card";

        const details = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = "Ride #" + ride.id;

        const route = document.createElement("p");
        route.textContent = ride.pickup + " to " + ride.destination;

        const dateTime = document.createElement("p");
        dateTime.textContent = ride.date + " - " + ride.time;

        const seats = document.createElement("p");
        seats.textContent = ride.availableSeats + " Available Seats";

        const status = document.createElement("p");
        status.textContent = "Status: " + ride.status;

        details.append(heading, route, dateTime, seats, status);

        const actions = document.createElement("div");

        const price = document.createElement("p");
        price.textContent = ride.costPerSeatJOD + " JOD / seat";

        const manageButton = document.createElement("button");
        manageButton.type = "button";
        manageButton.textContent = "Manage Ride";

        manageButton.addEventListener("click", function () {
            window.location.href =
                "manage-ride.html?rideId=" + encodeURIComponent(ride.id);
        });

        actions.append(price, manageButton);
        card.append(details, actions);
        ridesContainer.appendChild(card);
    });
});

document.addEventListener("DOMContentLoaded", function () {
    const manageRideForm = document.getElementById("manageRideForm");

    if (!manageRideForm) return;

    const currentUserId = sessionStorage.getItem("campusride_userId");
    const rideId = new URLSearchParams(window.location.search).get("rideId");

    const users = CampusRideData.read("users");
    const currentUser = users.find(user => user.id === currentUserId);

    if (!currentUser || currentUser.status !== "Active") {
        alert("Please log in with an active account.");
        window.location.href = "index.html";
        return;
    }

    const rides = CampusRideData.read("rides");
    const ride = rides.find(item => item.id === rideId);

    if (!ride || ride.driverId !== currentUserId) {
        alert("Ride not found or access denied.");
        window.location.href = "my-rides.html";
        return;
    }

    const pickup = document.getElementById("pickup");
    const destination = document.getElementById("destination");
    const date = document.getElementById("date");
    const time = document.getElementById("time");
    const seats = document.getElementById("seats");
    const cost = document.getElementById("cost");

    const updateButton = document.getElementById("updateRideBtn");
    const cancelButton = document.getElementById("cancelRideBtn");
    const completeButton = document.getElementById("completeRideBtn");

    pickup.value = ride.pickup;
    destination.value = ride.destination;
    date.value = ride.date;
    time.value = ride.time;
    seats.value = ride.totalSeats;
    cost.value = ride.costPerSeatJOD;

    function departurePassed() {
        return new Date(ride.date + "T" + ride.time) <= new Date();
    }

    function updateButtons() {
        const editable = ride.status === "Open" && !departurePassed();

        updateButton.disabled = !editable;
        cancelButton.disabled = !editable;
        completeButton.disabled =
            ride.status !== "Open" || !departurePassed();

        if (!editable) {
            [pickup, destination, date, time, seats, cost].forEach(input => {
                input.disabled = true;
            });
        }
    }

    updateButtons();

    manageRideForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (ride.status !== "Open" || departurePassed()) {
            alert("This ride can no longer be updated.");
            return;
        }

        const newPickup = pickup.value.trim();
        const newDestination = destination.value.trim();
        const newDate = date.value;
        const newTime = time.value;
        const newSeats = Number(seats.value);
        const newCost = Number(cost.value);

        const university = "university of jordan";

        if (
            newPickup.toLowerCase() !== university &&
            newDestination.toLowerCase() !== university
        ) {
            alert("Pickup or destination must be University of Jordan.");
            return;
        }

        if (newPickup.toLowerCase() === newDestination.toLowerCase()) {
            alert("Pickup and destination cannot be the same.");
            return;
        }

        const newDepartureDateTime = new Date(newDate + "T" + newTime);

        if (
            isNaN(newDepartureDateTime.getTime()) ||
            newDepartureDateTime <= new Date()
        ) {
            alert("Please choose a future date and time.");
            return;
        }

        const bookings = CampusRideData.read("bookings");

        const acceptedBookings = bookings.filter(booking =>
            booking.rideId === ride.id &&
            booking.status === "Accepted"
        ).length;

        const selectedVehicle = CampusRideData.read("vehicles").find(vehicle =>
            vehicle.id === ride.vehicleId &&
            vehicle.driverId === currentUserId
        );

        if (
            !selectedVehicle ||
            !Number.isInteger(newSeats) ||
            newSeats < 1 ||
            newSeats < acceptedBookings ||
            newSeats > selectedVehicle.capacity
        ) {
            alert("Seats must be within vehicle capacity and not less than accepted bookings.");
            return;
        }

        if (!Number.isFinite(newCost) || newCost < 0) {
            alert("Cost cannot be negative.");
            return;
        }

        ride.pickup = newPickup;
        ride.destination = newDestination;
        ride.date = newDate;
        ride.time = newTime;
        ride.totalSeats = newSeats;
        ride.availableSeats = newSeats - acceptedBookings;
        ride.costPerSeatJOD = newCost;

        CampusRideData.save("rides", rides);

        alert("Ride updated successfully!");
        window.location.href = "my-rides.html";
    });

    cancelButton.addEventListener("click", function () {
        if (!confirm("Are you sure you want to cancel this ride?")) {
            return;
        }

        if (ride.status !== "Open" || departurePassed()) {
            alert("This ride cannot be cancelled.");
            return;
        }

        ride.status = "Cancelled";
        ride.availableSeats = ride.totalSeats;

        const bookings = CampusRideData.read("bookings");

        bookings.forEach(booking => {
            if (
                booking.rideId === ride.id &&
                (booking.status === "Pending" ||
                    booking.status === "Accepted")
            ) {
                booking.status = "Cancelled";
            }
        });

        CampusRideData.save("rides", rides);
        CampusRideData.save("bookings", bookings);

        alert("Ride cancelled successfully!");
        window.location.href = "my-rides.html";
    });

    completeButton.addEventListener("click", function () {
        if (ride.status !== "Open" || !departurePassed()) {
            alert("This ride cannot be completed yet.");
            return;
        }

        if (!confirm("Confirm that this ride has been completed?")) {
            return;
        }

        ride.status = "Completed";

        const bookings = CampusRideData.read("bookings");

        bookings.forEach(booking => {
            if (
                booking.rideId === ride.id &&
                booking.status === "Pending"
            ) {
                booking.status = "Cancelled";
            }
        });

        CampusRideData.save("rides", rides);
        CampusRideData.save("bookings", bookings);

        alert("Ride completed successfully!");
        window.location.href = "my-rides.html";
    });
});

document.addEventListener("DOMContentLoaded", function () {
    const currentUserId = sessionStorage.getItem("campusride_userId");
    const users = CampusRideData.read("users");
    const currentUser = users.find(user => user.id === currentUserId);

    const vehicles = CampusRideData.read("vehicles");
    const rides = CampusRideData.read("rides");

    const vehicleContainer = document.getElementById("vehiclesContainer");
    const addVehicleForm = document.getElementById("addVehicleForm");
    const editVehicleForm = document.getElementById("editVehicleForm");

    if (vehicleContainer || addVehicleForm || editVehicleForm) {
        if (!currentUser || currentUser.status !== "Active") {
            alert("Please log in with an active account.");
            window.location.href = "index.html";
            return;
        }
    }

    if (vehicleContainer) {
        const myVehicles = vehicles.filter(vehicle =>
            vehicle.driverId === currentUserId
        );

        if (myVehicles.length === 0) {
            vehicleContainer.textContent = "You have not added any vehicles yet.";
        }

        myVehicles.forEach(vehicle => {
            const card = document.createElement("div");
            card.className = "ride-card";

            const details = document.createElement("div");

            const heading = document.createElement("h3");
            heading.textContent = vehicle.description;

            const plate = document.createElement("p");
            plate.textContent = "Plate: " + vehicle.plateInfo;

            const capacity = document.createElement("p");
            capacity.textContent = "Capacity: " + vehicle.capacity + " seats";

            details.append(heading, plate, capacity);

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.textContent = "Edit Vehicle";

            editButton.addEventListener("click", function () {
                window.location.href =
                    "edit-vehicle.html?vehicleId=" +
                    encodeURIComponent(vehicle.id);
            });

            card.append(details, editButton);
            vehicleContainer.appendChild(card);
        });
    }

    if (addVehicleForm) {
        addVehicleForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const description = document.getElementById("description").value.trim();
            const plateInfo = document.getElementById("plateInfo").value.trim();
            const capacity = Number(document.getElementById("capacity").value);

            if (!description || !plateInfo) {
                alert("Please complete all vehicle details.");
                return;
            }

            if (!Number.isInteger(capacity) || capacity < 1) {
                alert("Vehicle capacity must be a positive whole number.");
                return;
            }

            const newVehicle = {
                id: CampusRideData.newId(),
                driverId: currentUserId,
                description: description,
                plateInfo: plateInfo,
                capacity: capacity
            };

            vehicles.push(newVehicle);
            CampusRideData.save("vehicles", vehicles);

            alert("Vehicle added successfully!");
            window.location.href = "manage-vehicles.html";
        });
    }

    if (editVehicleForm) {
        const vehicleId = new URLSearchParams(window.location.search).get("vehicleId");

        const vehicle = vehicles.find(item =>
            item.id === vehicleId &&
            item.driverId === currentUserId
        );

        if (!vehicle) {
            alert("Vehicle not found or access denied.");
            window.location.href = "manage-vehicles.html";
            return;
        }

        const descriptionInput = document.getElementById("description");
        const plateInfoInput = document.getElementById("plateInfo");
        const capacityInput = document.getElementById("capacity");

        descriptionInput.value = vehicle.description;
        plateInfoInput.value = vehicle.plateInfo;
        capacityInput.value = vehicle.capacity;

        editVehicleForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const description = descriptionInput.value.trim();
            const plateInfo = plateInfoInput.value.trim();
            const capacity = Number(capacityInput.value);

            if (!description || !plateInfo) {
                alert("Please complete all vehicle details.");
                return;
            }

            if (!Number.isInteger(capacity) || capacity < 1) {
                alert("Vehicle capacity must be a positive whole number.");
                return;
            }

            const activeRides = rides.filter(ride =>
                ride.vehicleId === vehicle.id &&
                ride.status === "Open"
            );

            const requiredCapacity = activeRides.reduce((maximum, ride) =>
                Math.max(maximum, ride.totalSeats), 0
            );

            if (capacity < requiredCapacity) {
                alert("Capacity cannot be less than the seats required by your active rides.");
                return;
            }

            vehicle.description = description;
            vehicle.plateInfo = plateInfo;
            vehicle.capacity = capacity;

            CampusRideData.save("vehicles", vehicles);

            alert("Vehicle updated successfully!");
            window.location.href = "manage-vehicles.html";
        });
    }
});
