# SoS: Harvest Tracker — Ionic + Angular App

## Overview

- iPad‑friendly Ionic + Angular app with offline‑first storage.
- Uses Capacitor Preferences for persistence on device (localStorage fallback on web).
- Pages: Grids, Seeds, Summary with a Game Date toolbar (+/– day) and per‑cell status.

## Requirements

- Node 18+
- npm 9+
- Xcode (for iPad build)

## Run as PWA (Web)

1. cd `app`
2. `npm install`
3. `npm start`
4. Open <http://localhost:4200>

## iOS (Capacitor) Build

1. cd `app`
2. `npm run build`
3. `npx cap sync ios`
4. Open `app/ios/App.xcworkspace` in Xcode and run on an iPad simulator/device.

## Usage

- Add seeds on the Seeds tab (grow days, optional regrow days).
- On the Grids tab, tap cells to plant the first seed, harvest if harvestable, or uproot otherwise.
- Use the header controls to move the game date ±1 day; statuses update instantly.

## Notes

- Colors: Growing (warning), Harvestable (success), Regrowing (tertiary); Empty uses medium outline.
- Data persists locally via Capacitor Preferences on iOS and localStorage on web.
