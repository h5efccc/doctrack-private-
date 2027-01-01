# Document Tracker (demo prototype)

A clickable demo of a hospital chart-tracking app. Everything runs in the browser
with saved-in-your-browser sample data — no server, no login needed.

## Try it
Open the preview. On the log in page, use any **DEMO LOG INS** button (for example
Maria Santos - Medical Records), then walk the flow: CREATE TRACKER, PROCESSING,
SCAN QR, I RECEIVED IT, and the history timeline. Log out and sign in as a
different department to receive or undo sends.

The **RESET DEMO DATA** button restores the original sample records.

## Pages
- Log in / Register (or one-click demo log ins)
- Dashboard with search and status counts
- Create tracker (generates the QR label)
- Patient record (send files, undo, receive)
- Processing / Completed lists
- Scan QR (type the number; camera needs https)
- History timeline
- FAQ, Privacy, Terms

## Notes
- Sample data lives in this browser only (localStorage). Clearing site data
  or pressing RESET restores the seed.
- The original Node/Express version still lives in `server.js` and `server/`;
  it is not needed for this demo.
