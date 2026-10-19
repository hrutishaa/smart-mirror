// Mirror configuration. Widgets are placed on a 12 column grid.
// col and row are 1-based, span values are how many cells the widget covers.
// To add a widget: create it in src/widgets, register it in src/widgets/index.js,
// then list it here.

const config = {
  name: '',
  units: 'celsius', // or 'fahrenheit'
  clock24: false,
  fallbackLocation: { city: 'New York', latitude: 40.7128, longitude: -74.006 },
  calendarUrl: '', // public .ics link, needs to allow CORS
  newsUrl: 'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=6',
  rows: 6,
  widgets: [
    { type: 'clock', col: 1, row: 1, colSpan: 5, rowSpan: 2 },
    { type: 'weather', col: 9, row: 1, colSpan: 4, rowSpan: 2 },
    { type: 'calendar', col: 1, row: 3, colSpan: 4, rowSpan: 2 },
    { type: 'reminders', col: 9, row: 3, colSpan: 4, rowSpan: 2 },
    { type: 'compliment', col: 4, row: 5, colSpan: 6, rowSpan: 1 },
    { type: 'news', col: 1, row: 6, colSpan: 12, rowSpan: 1 },
  ],
}

export default config
