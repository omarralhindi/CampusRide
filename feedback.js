const reviewsContainer = document.getElementById("reviewsContainer");
const noReviewsMessage = document.getElementById("noReviewsMessage");
const reviewsError = document.getElementById("reviewsError");

function displayReviews() {
    try {
        const params = new URLSearchParams(window.location.search);
        const rideId = params.get("rideId");

        const reviews = CampusRideData.read("reviews");
        const users = CampusRideData.read("users");

        const rideReviews = reviews.filter(
            review => review.rideId === rideId
        );

        reviewsContainer.innerHTML = "";

        noReviewsMessage.style.display =
            rideReviews.length === 0 ? "block" : "none";

        rideReviews.forEach(review => {
            const student = users.find(
                user => user.id === review.studentId
            );

            const reviewCard = document.createElement("div");
            reviewCard.className = "review-card";

            const studentName = document.createElement("h3");
            studentName.textContent = student
                ? student.name
                : "Unknown Student";

            const rating = document.createElement("p");
            rating.textContent = `Rating: ${review.rating}/5`;

            const comment = document.createElement("p");
            comment.textContent = review.comment || "No comment provided.";

            const date = document.createElement("p");
            date.textContent = `Date: ${review.createdAt}`;

            reviewCard.append(studentName, rating, comment, date);
            reviewsContainer.appendChild(reviewCard);
        });

    } catch (error) {
        reviewsContainer.innerHTML = "";
        noReviewsMessage.style.display = "none";
        reviewsError.style.display = "block";
    }
}

if (reviewsContainer) {
    displayReviews();
}



const reviewForm = document.getElementById("reviewForm");

if (reviewForm) {
    reviewForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const reviewMessage = document.getElementById("reviewMessage");
        const rating = Number(document.getElementById("rating").value);
        const comment = document.getElementById("comment").value.trim();

        reviewMessage.textContent = "";

        try {
            const currentUserId = sessionStorage.getItem("campusride_userId");

            const params = new URLSearchParams(window.location.search);
            const rideId = params.get("rideId");

            if (!currentUserId) {
                reviewMessage.textContent = "Please log in first.";
                return;
            }

            if (!rideId) {
                reviewMessage.textContent = "Ride information is missing.";
                return;
            }

            const users = CampusRideData.read("users");
            const rides = CampusRideData.read("rides");
            const bookings = CampusRideData.read("bookings");
            const reviews = CampusRideData.read("reviews");

            const currentUser = users.find(
                user => user.id === currentUserId
            );

            if (!currentUser || currentUser.status !== "Active") {
                reviewMessage.textContent = "Your account is not active.";
                return;
            }

            if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
                reviewMessage.textContent = "Please select a rating from 1 to 5.";
                return;
            }

            const ride = rides.find(item => item.id === rideId);

            if (!ride || ride.status !== "Completed") {
                reviewMessage.textContent =
                    "You can only review completed rides.";
                return;
            }

            const acceptedBooking = bookings.find(
                booking =>
                    booking.rideId === rideId &&
                    booking.passengerId === currentUserId &&
                    booking.status === "Accepted"
            );

            if (!acceptedBooking) {
                reviewMessage.textContent =
                    "You must have an accepted booking to review this ride.";
                return;
            }

            const alreadyReviewed = reviews.some(
                review =>
                    review.rideId === rideId &&
                    review.studentId === currentUserId
            );

            if (alreadyReviewed) {
                reviewMessage.textContent =
                    "You have already reviewed this ride.";
                return;
            }

            const newReview = {
                id: CampusRideData.newId(),
                rideId: rideId,
                studentId: currentUserId,
                rating: rating,
                comment: comment,
                createdAt: new Date().toISOString()
            };

            reviews.push(newReview);
            CampusRideData.save("reviews", reviews);

            reviewMessage.textContent =
                "Review submitted successfully!";

            reviewForm.reset();

        } catch (error) {
            reviewMessage.textContent =
                "Something went wrong while submitting your review.";
        }
    });
}


const reportForm = document.getElementById("reportForm");

if (reportForm) {
    reportForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const reportMessage = document.getElementById("reportMessage");
        const reason = document.getElementById("reason").value;
        const description = document.getElementById("description").value.trim();

        reportMessage.textContent = "";

        try {
            const currentUserId = sessionStorage.getItem("campusride_userId");

            const params = new URLSearchParams(window.location.search);
            const targetType = params.get("type");
            const targetId = params.get("targetId");

            if (!currentUserId) {
                reportMessage.textContent = "Please log in first.";
                return;
            }

            if (!targetType || !targetId ||
                !["Ride", "Student"].includes(targetType)) {
                reportMessage.textContent = "Report target information is missing.";
                return;
            }

            const users = CampusRideData.read("users");
            const rides = CampusRideData.read("rides");

            const currentUser = users.find(
                user => user.id === currentUserId
            );

            if (!currentUser || currentUser.status !== "Active") {
                reportMessage.textContent = "Your account is not active.";
                return;
            }
const targetExists =
    targetType === "Ride"
        ? rides.some(ride => ride.id === targetId)
        : users.some(user => user.id === targetId);

if (!targetExists) {
    reportMessage.textContent = "The selected ride or student was not found.";
    return;
}
            if (!reason || !description) {
                reportMessage.textContent = "Please complete all fields.";
                return;
            }

            const reports = CampusRideData.read("reports");

            const newReport = {
                id: CampusRideData.newId(),
                reporterId: currentUserId,
                targetType: targetType,
                targetId: targetId,
                reason: reason,
                description: description,
                createdAt: new Date().toISOString(),
                status: "Pending",
                reviewerId: null
            };

            reports.push(newReport);
            CampusRideData.save("reports", reports);

           window.location.href = "report-submitted.html";

            

        } catch (error) {
            reportMessage.textContent =
                "Something went wrong while submitting your report.";
        }
    });
}
