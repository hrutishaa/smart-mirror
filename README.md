# Smart Mirror

Live demo: https://hrutishaa.github.io/smart-mirror/

[![CI](https://github.com/hrutishaa/smart-mirror/actions/workflows/ci.yml/badge.svg)](https://github.com/hrutishaa/smart-mirror/actions/workflows/ci.yml)

A smart mirror UI I built to run on a Raspberry Pi behind a two-way mirror. It's a React app with
widgets for the time, weather, calendar, news and reminders, a small voice assistant, and webcam hand
tracking so you can use it without touching the glass.

![Home screen](docs/home.png)

The demo runs with sample data where it has to (calendar, and news if the feed is down). Weather is real,
from Open-Meteo, using your location if you allow it and New York otherwise. Use the arrow keys or the
links at the bottom to switch between the home, assistant and settings pages. Hand tracking is off until
you turn it on in settings.

## Running it

```
npm install
npm run dev
```

`npm run build` makes a static build in `dist/`. `npm run check` serves that build, opens it in headless
Chromium and runs through the widgets, page switching and assistant. It needs `npx playwright install
chromium` once.

## Running tests

```
npm test
```

That runs the unit tests with Vitest. They cover the calendar parser, weather and news fetching
(with the network mocked), reminder storage, assistant commands, and a few widget helpers such as
the clock greeting and compliment lines. GitHub Actions runs the same tests on push and pull
request, then builds the app and runs `npm run check`.

## Widgets

Widgets live in `src/widgets` and are placed in `src/config.js` on a 12 column grid:

```js
{ type: 'weather', col: 9, row: 1, colSpan: 4, rowSpan: 2 }
```

To add one, write a component, add it to `src/widgets/index.js` and list it in the config. The same file
has the fallback city, units, calendar URL and news feed. The calendar takes any public .ics link as long
as the server allows cross origin requests, otherwise it shows sample events. Reminders are stored in
localStorage.

## Hand tracking

This uses MediaPipe's hand landmarker in the browser. The model and wasm files load from Google's and
jsDelivr's CDNs the first time you turn it on, and nothing leaves the browser. Point with your index
finger to move the cursor, pinch thumb and index together to click, and sweep your hand left or right
to change page. There is a camera preview toggle in settings which helps while you get used to it.

## Assistant

The assistant page takes typed or spoken questions (speech input needs a browser with the Web Speech API,
which in practice means Chrome) and reads answers out loud. Out of the box it handles the time and date,
weather, your calendar, news, adding and listing reminders, and a few jokes, all offline. If you put an
OpenAI compatible base URL, model and key into settings it sends everything else to that model. The key
is kept in localStorage only.

## Raspberry Pi and hardware

`pi/setup.sh` sets up a Pi as a kiosk: builds the app, serves it, starts Chromium full screen at boot,
rotates the screen and turns off blanking. `hardware/` has an OpenSCAD frame and camera mount with STL
exports. Parts list and build notes are in [docs/hardware.md](docs/hardware.md).

![Frame](docs/frame.png)

## Notes

GitHub Pages deploys from `.github/workflows/pages.yml` on every push to main. The build uses
`BASE_PATH=/smart-mirror/` there and `/` everywhere else.

Hand tracking on a Pi 4 runs at maybe 10 to 15 frames a second, which is fine for pointing but swipes
need to be a bit slower. A Pi 5 is better.

MIT licensed.
