<div align="center">

# FOVE Road Sense

**Smarter roads. Safer journeys.**

A road hazard map and navigation app for Nigeria. Report what is wrong with a road,
see what others reported, and get warned before you reach it.

![Next.js 16](https://img.shields.io/badge/Next.js-16-0b2a1d)
![React 19](https://img.shields.io/badge/React-19-0b2a1d)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-0b2a1d)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0b2a1d)
![.NET 10](https://img.shields.io/badge/API-.NET_10-0b2a1d)

[Features](#features) · [Quick start](#quick-start) · [How it works](#how-it-works) · [Project structure](#project-structure) · [Privacy](#privacy-and-safety) · [API](https://github.com/King-web-cell-05/fove-backend)

<img src="docs/screenshots/home.jpg" alt="The FOVE Road Sense home page" width="800">

</div>

## Why FOVE

A normal map tells you how to get there. FOVE also tells you what the road is like on the way: the potholes, floods and obstructions that people reported, which of them our team has verified, and the weather you will drive through.

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/navigation.jpg" alt="Turn-by-turn navigation with a warning for a verified pothole in 350 metres" width="300"><br>
      <sub><b>Live navigation</b> with a hazard warning</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/analytics.jpg" alt="Live trip numbers and a speed chart" width="300"><br>
      <sub><b>Live trip analytics</b> while you move</sub>
    </td>
  </tr>
</table>

<sub>The screenshots show the trip preview, with made-up hazards.</sub>

## Features

### Navigate

- **Live navigation.** An arrow glides along the road as you move, with spoken turn-by-turn directions. Take a wrong turn and a new route is found.
- **Hazard warnings.** "Verified pothole in 400 metres", early enough to slow down.
- **Trip analytics.** Speed, average, fastest, moving and stopped time, a speed chart, and how far ahead of or behind plan you are.
- **An arrival time that learns.** It adjusts to your real pace during the trip.
- **Trip preview.** Watch the whole trip before you leave.
- **Trip planner.** Car, bus, motorcycle, bicycle or walking, with the roads, hazards and weather on the way, and photos of the destination.

### Report

- **Simple reports.** Search for a place by name, use your location or tap the map. Add up to 4 photos.
- **No duplicates.** If someone already reported the same hazard, your report joins theirs.
- **"Is it still there?"** Drivers confirm a hazard or say that it is fixed.
- **Email updates** when a report is verified, under repair, resolved or rejected.

### Install

- **Works as an app** on phones and computers, with its own icon and full screen. Use **Install app** on the website. iPhones show the steps instead, because Apple has no install window.
- **Links open in the app** on Android and computers when the browser supports it. iPhones always open links in the browser.
- **Nothing old when offline.** A page says that there is no internet, instead of showing old hazards.

### Manage

- **Review area** for admins, with photos, history, corrections and hazards that people call fixed.
- **User management**, with search, verification status and suspension.

## Quick start

You need [Node.js](https://nodejs.org) 20.9 or newer, and the [FOVE API](https://github.com/King-web-cell-05/fove-backend) running on your computer.

```bash
git clone https://github.com/King-web-cell-05/fove-frontend.git
cd fove-frontend
npm install
npm run dev
```

Open the address that the terminal shows, usually http://localhost:3000. In development, the API accepts the website on ports 3000 and 3001.

### Settings

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:5282` with `npm run dev` | Address the browser uses for the API on your computer |
| `API_ORIGIN` | Not set | Online only. Address of the live API, such as `https://api.example.com`. The website then passes `/api` requests to it, so the login cookie works. Build again after changing it |
| `API_PROXY_KEY` | Not set | Online only, and secret. The same value as `Website__ProxyKey` on the API. `proxy.ts` sends it, so the API can refuse anyone who goes around the website. Never add `NEXT_PUBLIC_` to its name |

Put it in `.env.local`, which Git ignores. Everything that starts with `NEXT_PUBLIC_` can be read by every visitor, so never put a secret in it.

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the website for development |
| `npm run build` | Builds the version for real use |
| `npm start` | Runs that build |
| `npm run lint` | Checks the code |
| `npx tsc --noEmit` | Checks the types |

### Try navigation without driving

Plan a trip on the map and press **Preview**. For a real trip, use a phone with GPS. A laptop usually only guesses its position, which is too rough for navigation.

Phones share their location only with websites that use HTTPS, or with `localhost`. To test on a phone, the website needs an HTTPS address.

## How it works

```mermaid
flowchart LR
  B["Browser<br>Next.js website"] -->|"session cookie"| A["FOVE API<br>ASP.NET Core"]
  B -->|"map pictures"| O["OpenStreetMap"]
  A --> D[("PostgreSQL")]
  A --> E["Brevo<br>email"]
  A --> V["Valhalla<br>routes"]
  A --> P["Photon<br>place search"]
  A --> W["Open-Meteo<br>weather"]
  A --> K["Wikipedia and Wikimedia<br>photos"]
```

The API holds all secrets and makes every decision about who may do what. The website only decides what to show.

Navigation runs on the phone. `lib/drive.ts` and `lib/navigation.ts` compare each GPS position with the route to find the next turn, the hazards ahead and the time left. They contain only calculations, so they can be tested without a map.

### What the stages mean

| Stage | Meaning |
|---|---|
| **Reported** | Someone told us. We have not confirmed it. |
| **Verified** | Our team reviewed the report and accepted it. |
| **Resolved** | It was fixed. |

People decide every stage. No AI is used to detect or verify hazards.

## Project structure

```text
app/                  Pages and their addresses
components/
  admin/              Review area and user management
  auth/               Sign-up, sign-in, email codes, password reset
  dashboard/          Page frame and personal dashboard
  landing/            Public home page
  legal/              Layout of the Terms and Privacy pages
  map/                Map, trip planner, navigation, weather
  reports/            Report form, photos, report details
lib/                  API calls and calculations, without any layout
docs/screenshots/     Pictures for this page
```

Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, Leaflet and Supercluster.

This Next.js version differs from older ones. Read the guides in `node_modules/next/dist/docs/` before changing pages or routing.

## Privacy and safety

- A trip is not saved, and its speed and numbers never leave the device. The server gets a rough area to look up hazards, and your position only to plan a route or find a new one.
- Other users never see who reported a hazard, or the description and photos.
- Hidden details such as the GPS position are removed from photos.
- **No warning does not mean that a road is safe.** It may only mean that nobody has reported anything.

When a feature starts to store or share something new, update `app/privacy/page.tsx` and the date in `lib/site.ts` in the same change.

## Known limits

- Navigation works only while the page is open and the screen is on. A website cannot guide you from the background.
- Times do not include live traffic. The arrival time adjusts to your pace, but cannot see a traffic jam ahead.
- There are no public bus timetables for Nigeria, so bus trips follow the car route.
- The routing, place search and weather services are free public ones meant for light use. See the [API README](https://github.com/King-web-cell-05/fove-backend#readme) before going live.

## Credits

Maps © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors. Routes by [Valhalla](https://valhalla.github.io/valhalla/), hosted by FOSSGIS. Places by [Photon](https://photon.komoot.io). Weather by [Open-Meteo](https://open-meteo.com/). Photos from Wikipedia and Wikimedia Commons, credited beside each photo.

## Licence

No licence has been chosen yet, so all rights are reserved.
