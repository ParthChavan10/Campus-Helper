
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;

const assignmentFile = path.join(__dirname, "data", "assignments.json");
const eventFile = path.join(__dirname, "data", "events.json");
const resourceFile = path.join(__dirname, "data", "resources.json");

// Send JSON response
function sendJSON(res, status, data) {
    res.writeHead(status, {
        "Content-Type": "application/json"
    });

    res.end(JSON.stringify(data));
}

// Read JSON data
async function readData(file) {
    const data = await fs.promises.readFile(file, "utf8");
    return JSON.parse(data);
}

// Save JSON data
async function saveData(file, data) {
    await fs.promises.writeFile(
        file,
        JSON.stringify(data, null, 2)
    );
}

// Read request body
function getRequestBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";

        req.on("data", chunk => {
            body += chunk;

            if (body.length > 10000) {
                reject(new Error("Request too large"));
                req.destroy();
            }
        });

        req.on("end", () => {
            try {
                resolve(JSON.parse(body));
            } catch {
                reject(new Error("Invalid JSON"));
            }
        });

        req.on("error", reject);
    });
}

// Create HTTP server
const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");

    try {

        // =========================
        // ASSIGNMENT MANAGEMENT
        // =========================

        // GET all assignments
        if (
            url.pathname === "/api/assignments" &&
            req.method === "GET"
        ) {
            const assignments = await readData(assignmentFile);
            return sendJSON(res, 200, assignments);
        }

        // POST new assignment
        if (
            url.pathname === "/api/assignments" &&
            req.method === "POST"
        ) {
            const body = await getRequestBody(req);

            if (
                typeof body.title !== "string" ||
                !body.title.trim() ||
                body.title.length > 100 ||
                typeof body.subject !== "string" ||
                !body.subject.trim() ||
                body.subject.length > 60 ||
                typeof body.dueDate !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)
            ) {
                return sendJSON(res, 400, {
                    message: "Please enter valid assignment details"
                });
            }

            const assignments = await readData(assignmentFile);

            const newAssignment = {
                id: Date.now(),
                title: body.title.trim(),
                subject: body.subject.trim(),
                dueDate: body.dueDate,
                status: "Pending"
            };

            assignments.push(newAssignment);
            await saveData(assignmentFile, assignments);

            return sendJSON(res, 201, newAssignment);
        }

        // Assignment ID
        const assignmentMatch = url.pathname.match(
            /^\/api\/assignments\/(\d+)$/
        );

        // PATCH assignment status
        if (assignmentMatch && req.method === "PATCH") {
            const id = Number(assignmentMatch[1]);
            const assignments = await readData(assignmentFile);

            const assignment = assignments.find(
                item => item.id === id
            );

            if (!assignment) {
                return sendJSON(res, 404, {
                    message: "Assignment not found"
                });
            }

            assignment.status = "Completed";
            await saveData(assignmentFile, assignments);

            return sendJSON(res, 200, assignment);
        }

        // DELETE assignment
        if (assignmentMatch && req.method === "DELETE") {
            const id = Number(assignmentMatch[1]);
            const assignments = await readData(assignmentFile);

            const updatedAssignments = assignments.filter(
                item => item.id !== id
            );

            if (updatedAssignments.length === assignments.length) {
                return sendJSON(res, 404, {
                    message: "Assignment not found"
                });
            }

            await saveData(assignmentFile, updatedAssignments);

            return sendJSON(res, 200, {
                message: "Assignment deleted successfully"
            });
        }

        // =========================
        // EVENTS MANAGEMENT
        // =========================

        // GET all events
        if (
            url.pathname === "/api/events" &&
            req.method === "GET"
        ) {
            const events = await readData(eventFile);
            return sendJSON(res, 200, events);
        }

        // POST new event
        if (
            url.pathname === "/api/events" &&
            req.method === "POST"
        ) {
            const body = await getRequestBody(req);

            if (
                typeof body.title !== "string" ||
                !body.title.trim() ||
                body.title.length > 100 ||
                typeof body.date !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(body.date) ||
                typeof body.time !== "string" ||
                !/^\d{2}:\d{2}$/.test(body.time) ||
                typeof body.venue !== "string" ||
                !body.venue.trim() ||
                body.venue.length > 100
            ) {
                return sendJSON(res, 400, {
                    message: "Please enter valid event details"
                });
            }

            const events = await readData(eventFile);

            const newEvent = {
                id: Date.now(),
                title: body.title.trim(),
                date: body.date,
                time: body.time,
                venue: body.venue.trim()
            };

            events.push(newEvent);
            await saveData(eventFile, events);

            return sendJSON(res, 201, newEvent);
        }

        // Event ID
        const eventMatch = url.pathname.match(
            /^\/api\/events\/(\d+)$/
        );

        // DELETE event
        if (eventMatch && req.method === "DELETE") {
            const id = Number(eventMatch[1]);
            const events = await readData(eventFile);

            const updatedEvents = events.filter(
                item => item.id !== id
            );

            if (updatedEvents.length === events.length) {
                return sendJSON(res, 404, {
                    message: "Event not found"
                });
            }

            await saveData(eventFile, updatedEvents);

            return sendJSON(res, 200, {
                message: "Event deleted successfully"
            });
        }

        // =========================
        // STUDY RESOURCES MANAGEMENT
        // =========================

        // GET all resources
        if (
            url.pathname === "/api/resources" &&
            req.method === "GET"
        ) {
            const resources = await readData(resourceFile);
            return sendJSON(res, 200, resources);
        }

        // POST new resource
        if (
            url.pathname === "/api/resources" &&
            req.method === "POST"
        ) {
            const body = await getRequestBody(req);

            const allowedTypes = [
                "PDF",
                "Notes",
                "Video",
                "Website"
            ];

            let validLink = false;

            try {
                const parsedLink = new URL(body.link);
                validLink =
                    parsedLink.protocol === "http:" ||
                    parsedLink.protocol === "https:";
            } catch {
                validLink = false;
            }

            if (
                typeof body.title !== "string" ||
                !body.title.trim() ||
                body.title.length > 100 ||
                typeof body.subject !== "string" ||
                !body.subject.trim() ||
                body.subject.length > 60 ||
                !allowedTypes.includes(body.type) ||
                typeof body.link !== "string" ||
                body.link.length > 500 ||
                !validLink
            ) {
                return sendJSON(res, 400, {
                    message: "Please enter valid resource details and a valid link"
                });
            }

            const resources = await readData(resourceFile);

            const newResource = {
                id: Date.now(),
                title: body.title.trim(),
                subject: body.subject.trim(),
                type: body.type,
                link: body.link.trim()
            };

            resources.push(newResource);
            await saveData(resourceFile, resources);

            return sendJSON(res, 201, newResource);
        }

        // Resource ID
        const resourceMatch = url.pathname.match(
            /^\/api\/resources\/(\d+)$/
        );

        // DELETE resource
        if (resourceMatch && req.method === "DELETE") {
            const id = Number(resourceMatch[1]);
            const resources = await readData(resourceFile);

            const updatedResources = resources.filter(
                item => item.id !== id
            );

            if (updatedResources.length === resources.length) {
                return sendJSON(res, 404, {
                    message: "Resource not found"
                });
            }

            await saveData(resourceFile, updatedResources);

            return sendJSON(res, 200, {
                message: "Resource deleted successfully"
            });
        }

        // =========================
        // FRONTEND FILES
        // =========================

        const files = {
            "/": "index.html",
            "/style.css": "style.css",
            "/script.js": "script.js"
        };

        const fileName = files[url.pathname];

        if (fileName && req.method === "GET") {
            const filePath = path.join(
                __dirname,
                "public",
                fileName
            );

            const data = await fs.promises.readFile(filePath);

            const contentTypes = {
                ".html": "text/html",
                ".css": "text/css",
                ".js": "text/javascript"
            };

            const extension = path.extname(filePath);

            res.writeHead(200, {
                "Content-Type": contentTypes[extension]
            });

            return res.end(data);
        }

        return sendJSON(res, 404, {
            message: "Route not found"
        });

    } catch (error) {
        console.error(error);

        if (!res.headersSent) {
            const status =
                error.message === "Invalid JSON" ||
                error.message === "Request too large"
                    ? 400
                    : 500;

            sendJSON(res, status, {
                message: status === 400
                    ? error.message
                    : "Internal server error"
            });
        }
    }
});

// Start server
server.listen(PORT, () => {
    console.log(
        `Campus Helper running at http://localhost:${PORT}`
    );
});
