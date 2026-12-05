# Horizon Travel — Travel Agency Web Application

Web Programming project (ST2WP) — HTML5, CSS3, JavaScript and Vue.js 3 (Options API, Single File Components), at the level of the course labs.

## Run the project

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Accounts

- Admin portal ("Admin" in the menu): username `admin`, password `Travel2026!`
- Customers do not need an account: a booking is found with its reference + email address on "My Bookings".
- Example booking: `TRV-14821` / `emma.martin@example.com`

## Reset the demo data

Browser developer tools > Application > Local Storage > delete `travelPackages` and `travelBookings`, then refresh the page.

## Folder structure

```
src/main.js          creates the app, saves the initial data in localStorage on the first visit
src/initialData.js   initial packages and bookings (arrays of objects)
src/App.vue          header + the current page (v-if) + footer
src/pages/           one component per page
src/components/      reusable components
src/assets/main.css  global styles
```
