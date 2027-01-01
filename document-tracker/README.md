# Document Tracker

## Run it
1. Install **Node.js** (the LTS version) from nodejs.org. Do this once.
2. Open this folder in VS Code.
3. Open the terminal (Terminal > New Terminal) and type:  `node server.js`
4. Open `http://localhost:3000` in your browser.

On Windows you can also double-click `start.bat`.
Keep the terminal open while using the website. Press Ctrl+C to stop it.

## Try it
1. Register one account in **Medical Records** and one in **Imaging Services** (each with its own Gmail).
2. Log in as Medical Records, press CREATE TRACKER, send to Imaging Services.
3. Log in as Imaging Services (use a private window), press I RECEIVED IT.

## Use a phone
Connect the phone to the same Wi-Fi as the computer and open the
"On a phone" address shown in the terminal. If Windows asks, allow Node.js on private networks.

## Where things are
- `public/`  pages (.html), style (`css/`), page scripts (`js/`), QR tools (`lib/`)
- `server/`  login, tracking rules, saving
- `server/departments.js`  the list of departments
- `data/db.json`  all saved records (appears after the first registration). Back this up.

## Before real patient data
This version is for testing with made-up names. Before real use it needs https,
a rule for who may register, and approval from the hospital's Data Protection Officer.
