# Curtis Drone Dashboard

SR3/Rigger 3-style drone and vehicle dashboard for the Nashville Shadowrun campaign.

## What it does

- Tracks Curtis's vehicles and drones using SR3 fields: Handling, Speed, Accel, Body, Armor, Signature, Autonav, Pilot, Sensor, Cargo, Load.
- Tracks operational status, SR3 vehicle damage level, weapon mounts, damage codes, ammunition, equipment, and notes.
- Auto-saves in the browser with `localStorage`.
- Exports/imports JSON so Curtis can back up session state or move it between machines.

## Current persistence model

Version 1 is a static web app. Persistence is per browser/device via local storage, with explicit JSON export/import for backup.

For shared multi-device persistence, the next step is adding a small backend such as Cloudflare D1/KV with Discord login or a simple GM-managed shared save endpoint.

## Development

```sh
npm install
npm run build
npm run dev
```

## Deployment

This repo is configured for GitHub Pages at:

`https://hanclintoclaw-pixel.github.io/drone-dashboard/`
