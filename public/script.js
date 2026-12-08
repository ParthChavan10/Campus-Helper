
const assignmentForm = document.getElementById("assignmentForm");
const assignmentList = document.getElementById("assignmentList");

const eventForm = document.getElementById("eventForm");
const eventList = document.getElementById("eventList");

const resourceForm = document.getElementById("resourceForm");
const resourceList = document.getElementById("resourceList");


// =========================
// ASSIGNMENT MANAGEMENT
// =========================

// Load assignments
async function loadAssignments() {
    try {
        const response = await fetch("/api/assignments");

        if (!response.ok) {
            throw new Error("Unable to load assignments");
        }

        const assignments = await response.json();

        assignmentList.innerHTML = "";

        if (assignments.length === 0) {
            assignmentList.textContent = "No assignments added yet.";
        }

        assignments.forEach(assignment => {
            const div = document.createElement("div");

            div.className =
                assignment.status === "Completed"
                    ? "assignment-item completed"
                    : "assignment-item";

            const details = document.createElement("div");

            const title = document.createElement("h4");
            title.textContent = assignment.title;

            const subject = document.createElement("p");
            subject.textContent = "Subject: " + assignment.subject;

            const dueDate = document.createElement("p");
            dueDate.textContent = "Due Date: " + assignment.dueDate;

            const status = document.createElement("p");
            status.textContent = "Status: " + assignment.status;

            details.append(title, subject, dueDate, status);

            const actions = document.createElement("div");
            actions.className = "assignment-actions";

            if (assignment.status !== "Completed") {
                const completeButton = document.createElement("button");

                completeButton.textContent = "Complete";
                completeButton.className = "complete-btn";

                completeButton.addEventListener("click", () => {
                    updateAssignment(assignment.id);
                });

                actions.appendChild(completeButton);
            }

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", () => {
                deleteAssignment(assignment.id);
            });

            actions.appendChild(deleteButton);

            div.append(details, actions);
            assignmentList.appendChild(div);
        });

        updateDashboard(assignments);

    } catch (error) {
        assignmentList.textContent = error.message;
    }
}

// Add assignment
assignmentForm.addEventListener("submit", async event => {
    event.preventDefault();

    const assignment = {
        title: document.getElementById("title").value.trim(),
        subject: document.getElementById("subject").value.trim(),
        dueDate: document.getElementById("dueDate").value
    };

    try {
        const response = await fetch("/api/assignments", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(assignment)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        assignmentForm.reset();
        await loadAssignments();

        alert("Assignment added successfully!");

    } catch (error) {
        alert(error.message);
    }
});

// Update assignment
async function updateAssignment(id) {
    try {
        const response = await fetch(
            "/api/assignments/" + id,
            {
                method: "PATCH"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to update assignment");
        }

        await loadAssignments();

    } catch (error) {
        alert(error.message);
    }
}

// Delete assignment
async function deleteAssignment(id) {
    if (!confirm("Are you sure you want to delete this assignment?")) {
        return;
    }

    try {
        const response = await fetch(
            "/api/assignments/" + id,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to delete assignment");
        }

        await loadAssignments();
        alert("Assignment deleted successfully!");

    } catch (error) {
        alert(error.message);
    }
}

// Update dashboard
function updateDashboard(assignments) {
    const total = assignments.length;

    const completed = assignments.filter(
        item => item.status === "Completed"
    ).length;

    const pending = total - completed;

    document.getElementById("totalAssignments").textContent = total;
    document.getElementById("completedAssignments").textContent = completed;
    document.getElementById("pendingAssignments").textContent = pending;
}


// =========================
// EVENTS MANAGEMENT
// =========================

// Load events
async function loadEvents() {
    try {
        const response = await fetch("/api/events");

        if (!response.ok) {
            throw new Error("Unable to load events");
        }

        const events = await response.json();

        eventList.innerHTML = "";

        if (events.length === 0) {
            eventList.textContent = "No upcoming events added yet.";
            return;
        }

        events.sort((a, b) => {
            const first = new Date(a.date + "T" + a.time);
            const second = new Date(b.date + "T" + b.time);

            return first - second;
        });

        events.forEach(event => {
            const div = document.createElement("div");
            div.className = "assignment-item event-item";

            const details = document.createElement("div");

            const title = document.createElement("h4");
            title.textContent = event.title;

            const date = document.createElement("p");
            date.textContent = "Date: " + event.date;

            const time = document.createElement("p");
            time.textContent = "Time: " + event.time;

            const venue = document.createElement("p");
            venue.textContent = "Venue: " + event.venue;

            details.append(title, date, time, venue);

            const actions = document.createElement("div");
            actions.className = "assignment-actions";

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", () => {
                deleteEvent(event.id);
            });

            actions.appendChild(deleteButton);

            div.append(details, actions);
            eventList.appendChild(div);
        });

    } catch (error) {
        eventList.textContent = error.message;
    }
}

// Add event
eventForm.addEventListener("submit", async event => {
    event.preventDefault();

    const newEvent = {
        title: document.getElementById("eventTitle").value.trim(),
        date: document.getElementById("eventDate").value,
        time: document.getElementById("eventTime").value,
        venue: document.getElementById("eventVenue").value.trim()
    };

    try {
        const response = await fetch("/api/events", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newEvent)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        eventForm.reset();
        await loadEvents();

        alert("Event added successfully!");

    } catch (error) {
        alert(error.message);
    }
});

// Delete event
async function deleteEvent(id) {
    if (!confirm("Are you sure you want to delete this event?")) {
        return;
    }

    try {
        const response = await fetch(
            "/api/events/" + id,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to delete event");
        }

        await loadEvents();
        alert("Event deleted successfully!");

    } catch (error) {
        alert(error.message);
    }
}


// =========================
// STUDY RESOURCES MANAGEMENT
// =========================

// Load resources
async function loadResources() {
    try {
        const response = await fetch("/api/resources");

        if (!response.ok) {
            throw new Error("Unable to load resources");
        }

        const resources = await response.json();

        resourceList.innerHTML = "";

        if (resources.length === 0) {
            resourceList.textContent = "No study resources added yet.";
            return;
        }

        resources.forEach(resource => {
            const div = document.createElement("div");
            div.className = "assignment-item resource-item";

            const details = document.createElement("div");

            const title = document.createElement("h4");
            title.textContent = resource.title;

            const subject = document.createElement("p");
            subject.textContent = "Subject: " + resource.subject;

            const type = document.createElement("p");
            type.textContent = "Type: " + resource.type;

            const link = document.createElement("a");
            link.textContent = "Open Resource";
            link.href = resource.link;
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            details.append(title, subject, type, link);

            const actions = document.createElement("div");
            actions.className = "assignment-actions";

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", () => {
                deleteResource(resource.id);
            });

            actions.appendChild(deleteButton);

            div.append(details, actions);
            resourceList.appendChild(div);
        });

    } catch (error) {
        resourceList.textContent = error.message;
    }
}

// Add resource
resourceForm.addEventListener("submit", async event => {
    event.preventDefault();

    const newResource = {
        title: document.getElementById("resourceTitle").value.trim(),
        subject: document.getElementById("resourceSubject").value.trim(),
        type: document.getElementById("resourceType").value,
        link: document.getElementById("resourceLink").value.trim()
    };

    try {
        const response = await fetch("/api/resources", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newResource)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        resourceForm.reset();
        await loadResources();

        alert("Study resource added successfully!");

    } catch (error) {
        alert(error.message);
    }
});

// Delete resource
async function deleteResource(id) {
    if (!confirm("Are you sure you want to delete this resource?")) {
        return;
    }

    try {
        const response = await fetch(
            "/api/resources/" + id,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to delete resource");
        }

        await loadResources();
        alert("Study resource deleted successfully!");

    } catch (error) {
        alert(error.message);
    }
}


// =========================
// LOAD ALL DATA
// =========================

loadAssignments();
loadEvents();
loadResources();
