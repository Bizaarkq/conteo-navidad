// The signs of the buttons, drawn for this page: solid shapes in the colours of each holiday.
// a: the accent of the holiday, b: the colour of the text, c: a detail cut in the colour of the panel.
const SHAPES = {
  calendar:
    '<path class="icon-b" d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path class="icon-a" d="M5 4h14a2 2 0 0 1 2 2v3.6H3V6a2 2 0 0 1 2-2zM6.6 1.6h2.6v4H6.6zM14.8 1.6h2.6v4h-2.6z"/><path class="icon-c" d="M6 12h3v2.6H6zM10.5 12h3v2.6h-3zM15 12h3v2.6h-3zM6 16h3v2.6H6zM10.5 16h3v2.6h-3z"/>',
  share:
    '<path class="icon-b" d="M3 12h3.4v6.6h11.2V12H21v8.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20.5z"/><path class="icon-a" d="M12 1.5l6 6.5h-4.2v7.5h-3.6V8H6z"/>',
  message:
    '<path class="icon-b" d="M3.5 4.5h17A1.5 1.5 0 0 1 22 6v12.5a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5V6a1.5 1.5 0 0 1 1.5-1.5z"/><path class="icon-c" d="M2 7.8V5.5h20v2.3l-10 7.4z"/><path class="icon-a" d="M3 4.5h18l-9 8.3z"/>',
  cake:
    '<path class="icon-b" d="M3 13h18v7.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20.5zM6.4 6.5h2.2V11H6.4zM10.9 6.5h2.2V11h-2.2zM15.4 6.5h2.2V11h-2.2z"/><path class="icon-a" d="M4.5 10h15a1.5 1.5 0 0 1 1.5 1.5v3c-1.5 2.4-3 2.4-4.5 0-1.5 2.4-3 2.4-4.5 0-1.5 2.4-3 2.4-4.5 0-1.5 2.4-3 2.4-4.5 0v-3A1.5 1.5 0 0 1 4.5 10zM7.5 1.5c1.8 2.2 1.5 4-0 4s-1.8-1.8 0-4zM12 1.5c1.8 2.2 1.5 4 0 4s-1.8-1.8 0-4zM16.5 1.5c1.8 2.2 1.5 4 0 4s-1.8-1.8 0-4z"/>',
  pencil:
    '<path class="icon-a" d="M14.3 5.2l4.5 4.5L8.5 20 4 15.5z"/><path class="icon-b" d="M3.3 16.6l4.1 4.1L2 22zM15.5 4l1.7-1.7a1.5 1.5 0 0 1 2.1 0l2.4 2.4a1.5 1.5 0 0 1 0 2.1L20 8.5z"/>',
  trash:
    '<path class="icon-b" d="M4.5 8.5h15l-1.2 12a1.7 1.7 0 0 1-1.7 1.5H7.4a1.7 1.7 0 0 1-1.7-1.5z"/><path class="icon-a" d="M9 2h6v2.2h5.5v3h-17v-3H9z"/><path class="icon-c" d="M8.6 11h1.9v8H8.6zM13.5 11h1.9v8h-1.9z"/>',
  plus: '<path class="icon-a" d="M9.8 3h4.4v6.8H21v4.4h-6.8V21H9.8v-6.8H3V9.8h6.8z"/>',
  bell:
    '<path class="icon-a" d="M10.5 2h3v1.8c3.3.7 5 3.2 5 6.7v4l2.5 3.5H3l2.5-3.5v-4c0-3.5 1.7-6 5-6.7z"/><path class="icon-b" d="M9 19.2h6a3 3 0 0 1-6 0z"/>',
  microphone:
    '<path class="icon-a" d="M12 1.5a4 4 0 0 1 4 4v5a4 4 0 0 1-8 0v-5a4 4 0 0 1 4-4z"/><path class="icon-b" d="M4.5 10h2.4c0 3.3 2 5.2 5.1 5.2s5.1-1.9 5.1-5.2h2.4c0 4-2.3 6.7-6.2 7.3v2.2h3.2V22h-9v-2.5h3.2v-2.2C6.8 16.7 4.5 14 4.5 10z"/>',
  close: '<path class="icon-b" d="M5.6 2.8L12 9.2l6.4-6.4 2.8 2.8-6.4 6.4 6.4 6.4-2.8 2.8-6.4-6.4-6.4 6.4-2.8-2.8L9.2 12 2.8 5.6z"/>',
};

/** The markup of a sign. It says nothing to screen readers: the button needs its own name. */
export const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${SHAPES[name]}</svg>`;
