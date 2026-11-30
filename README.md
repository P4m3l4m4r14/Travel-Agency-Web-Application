# Horizon Travel — Travel Agency Web Application

Web Programming project (ST2WP) — HTML5, CSS3, JavaScript and Vue.js 3 (Options API, Single File Components, Vue Router).

## Run the project

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Then open the URL displayed by Vite (usually http://localhost:5173).

The data files in `public/data` are loaded with `fetch()`, so the project must be run with the development server (not by opening `index.html` directly).

## Accounts

- Admin portal: `/admin` — username `admin`, password `Travel2026!`
- Customers do not need an account: a booking is found with its reference + email address on `/my-bookings`.
- Example booking: `TRV-A7K2P9` / `emma.martin@example.com`

## Reset the demo data

Open the browser developer tools > Application > Local Storage > delete the `travelAgency_*` keys, then refresh the page. The initial JSON data will be loaded again.

## Folder structure

```
public/data/          initial data (JSON)
src/main.js           entry point (createApp, router, data loading)
src/App.vue           root component (header + router-view + footer)
src/router/index.js   routes
src/services/         "backend": validation, storage, business rules
src/components/       reusable components (+ admin/ for the portal)
src/views/            one component per page
src/assets/main.css   global styles
```
