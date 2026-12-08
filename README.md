# Campus Helper

## Problem Statement
College students often find it difficult to manage assignments, remember college events, and organize study materials. Campus Helper provides a single platform to manage these activities easily.

## Features

### 1. Assignment Management
- Add assignments with title, subject, and due date.
- Mark assignments as completed.
- Delete assignments.
- View total, completed, and pending assignments.

### 2. College Events Management
- Add college events with date, time, and venue.
- View upcoming events.
- Delete events.

### 3. Study Resources Management
- Add study resources with title, subject, type, and URL.
- Open resource links.
- Delete resources.
- Supports PDF, Notes, Video, and Website resources.

## Technologies Used
- HTML
- CSS
- JavaScript
- Node.js
- JSON

## Project Structure

```text
Campus-Helper/
├── data/
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── server.js
├── package.json
├── package-lock.json
└── README.md
```

## How to Run the Project

1. Clone the repository:

```bash
git clone https://github.com/ParthChavan10/Campus-Helper.git
```

2. Open the project folder:

```bash
cd Campus-Helper
```

3. Install dependencies:

```bash
npm install
```

4. Start the server:

```bash
npm start
```

5. Open in your browser:

```text
http://localhost:3000
```

## Data Storage
The application uses JSON files to store assignments, college events, and study resources. Node.js handles data reading and writing.

## Future Improvements
- Student login and authentication.
- Search and filtering options.
- More detailed dashboard statistics.
- Integration with MongoDB or MySQL.

## Author
Parth Chavan