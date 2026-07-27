# D&L Marketing — Fleet Manager

Demo transporter management platform for **D&L Marketing**.

Works in the browser on **Android**, **iOS**, and **Windows** (responsive web app). Data is saved in the browser with local storage so you can try it without a backend.

## Features

- **Schedules** — plan loads up to 7 days ahead, multiple entries per day, grouped by truck (origin, destination, estimated hours, completed)
- **Trucks** — registration number, vehicle description, driver, active / on leave
- **Maintenance** — start & current kilometres, service intervals, out-of-schedule notes; add/remove vehicles from the service register
- **Overview** — today’s progress, upcoming loads, fleet snapshot

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

## Demo data

Sample South African fleet data loads on first visit. Use **Reset** in the top bar to restore the sample set.
