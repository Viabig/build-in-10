# Timetable Tetris — weekly puzzle planner

Timetable Tetris is a lightweight weekly planner. Click a calendar slot to add an activity, then drag blocks to move them across days and times.

## Features
- Days are rows and time runs horizontally from 7am to 8pm.
- The calendar uses 30-minute scheduling increments.
- Click a time slot to create an activity; its day and start time are prefilled.
- Edit or delete activities from the activity dialog.
- Drag-and-drop movement preserves each activity's duration and snaps to half-hour increments.
- Overlapping activities are highlighted and trigger a friendly conflict message.
- A custom in-page confirmation dialog protects the whole week when using Clear week.
- Busy days receive a light-hearted packed-schedule message.
- Print the timetable or save it as a PDF from the browser.
- Activities are held in JavaScript memory only. Refreshing the page clears the timetable.

## Project structure
- `index.html` — page markup and accessible dialogs
- `css/styles.css` — styling, responsive layout and print mode
- `js/timetable.js` — time helpers, validation, overlap detection and block colours
- `js/ui.js` — calendar rendering and pointer-based drag interactions
- `js/app.js` — session state, dialogs, feedback and event handling

## Run locally
Open `index.html` in a modern browser. The Google Fonts import is optional; the page falls back to system sans-serif and monospace fonts if it is unavailable.


There is no framework, backend, database, login, build step or persistent browser storage.
