# HHFD Daily Staffing

Static web app (works on iPad, iPhone, Android, desktop). All data stays in each device's browser.

## Use
Open the site, then Under the Hood -> Data -> import `HHFD-roster-with-certs.json` (kept OUT of this repo).
Rotations tab: build crew rotations by dragging roster names; printable.
Back up often: Under the Hood -> Data -> export. Clearing browser/site data erases the device's copy.

## Develop
    npm install
    npm run dev       # local
    npm run build     # outputs dist/

## Deploy
Push to `main`; the workflow in `.github/workflows/pages.yml` publishes `dist/`.
Repo Settings -> Pages -> Source: GitHub Actions.
