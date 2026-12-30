const CampusRideData = {
    read(key) {
        return JSON.parse(
            localStorage.getItem("campusride_" + key) || "[]"
        );
    },

    save(key, data) {
        localStorage.setItem(
            "campusride_" + key,
            JSON.stringify(data)
        );
    },

    newId() {
        return crypto.randomUUID();
    }
};
function seedData(key, data) {
    if (localStorage.getItem("campusride_" + key) === null) {
        CampusRideData.save(key, data);
    }
}

seedData("users", [
    { id: "U1", name: "Student", studentId: "1000001", email: "student@ju.edu.jo", role: "student", status: "Active" },
    { id: "U2", name: "Ahmad Ali", studentId: "1000002", email: "driver@ju.edu.jo", role: "student", status: "Active" },
    { id: "A1", name: "Admin", email: "admin@ju.edu.jo", role: "admin", status: "Active" }
]);

seedData("vehicles", [
    { id: "V1", driverId: "U2", description: "Toyota Corolla", plateInfo: "Demo Plate", capacity: 4 }
]);

let demoDate = new Date();
demoDate.setDate(demoDate.getDate() + 7);

seedData("rides", [
    {
        id: "R1",
        driverId: "U2",
        vehicleId: "V1",
        pickup: "Khalda",
        destination: "University of Jordan",
        date: demoDate.toISOString().slice(0, 10),
        time: "08:00",
        totalSeats: 3,
        availableSeats: 3,
        costPerSeatJOD: 1.5,
        status: "Open"
    }
]);

seedData("bookings", []);
seedData("reports", []);
seedData("reviews", []);