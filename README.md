# Curtis Drone Dashboard

SR3/Rigger 3-style drone and vehicle dashboard for the Nashville Shadowrun campaign.

## What it does

- Tracks Curtis's vehicles and drones using SR3 fields: Handling, Speed, Accel, Body, Armor, Signature, Autonav, Pilot, Sensor, Cargo, Load.
- Tracks operational status, SR3 vehicle damage level, weapon mounts, damage codes, ammunition, equipment, and notes.
- Auto-saves local draft/session state in the browser with `localStorage`.
- Exports/imports JSON so Curtis can back up session state or move it between machines.
- Opens a prefilled GitHub Issue when a player wants canonical repo/wiki updates applied after a run.

## Current persistence model

Version 1 is a static web app. Local persistence is per browser/device via local storage, with explicit JSON export/import for backup.

Global persistence uses GitHub Issues as a permission-scoped request queue. The **Persist Changes via GitHub Issue** button creates a human-readable issue with a fenced JSON Patch delta against the bundled canonical seed state when the request is small enough for a URL. Oversized deltas download as a JSON file; attach that file to the opened issue before submitting. Cindy should only act on issues opened by repository members/collaborators, or issues explicitly approved in-thread by a repository member.

The app warns on navigation when local global-impact state differs from the last submitted persistence-request snapshot.

## Development

```sh
npm install
npm run build
npm run dev
```

## Deployment

This repo is configured for GitHub Pages at:

`https://hanclintoclaw-pixel.github.io/drone-dashboard/`
