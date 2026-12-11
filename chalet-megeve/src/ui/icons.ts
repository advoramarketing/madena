// Inline SVG-iconen (lijntekening, kleur via currentColor). Geen externe bestanden of icoonfonts.

const svg = (body: string, vb = '0 0 24 24') =>
  `<svg class="cm-ico" viewBox="${vb}" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const ICON = {
  dag: svg(
    '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
  ),
  schemering: svg(
    '<path d="M6.5 16a5.5 5.5 0 0 1 11 0"/><path d="M3 16h18M6 19.5h12"/><path d="M12 5.2v2.6M5.2 8.6l1.8 1.8M18.8 8.6 17 10.4"/>',
  ),
  nacht: svg('<path d="M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5a7.8 7.8 0 1 0 10.1 10.1Z"/><path d="M17 4.2v2.6M15.7 5.5h2.6" stroke-width="1.1"/>'),
  wandel: svg('<circle cx="12.5" cy="4.6" r="1.7"/><path d="M10.2 21l1.6-6.2-2.3-2.2.9-4.4 3.3 2.6 2.8.6"/><path d="M9.6 8.4 7 10.6 6.4 14M11.8 14.8 15 17l.8 4"/>'),
  orbit: svg('<ellipse cx="12" cy="12" rx="9.5" ry="4.2"/><path d="M8.2 12.2 12 6.5l3.8 5.7v4.2H8.2Z"/>'),
  doorsnede: svg('<path d="M3 8.5 12 4l9 4.5-9 4.5Z"/><path d="M3 12.5l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5" opacity=".55"/>'),
  play: svg('<path d="M8 5.5v13l10.5-6.5Z" fill="currentColor" stroke="none"/>'),
  stop: svg('<rect x="7" y="7" width="10" height="10" rx="1" fill="currentColor" stroke="none"/>'),
  camera: svg('<path d="M4 8.2h3.2L8.8 6h6.4l1.6 2.2H20v10.3H4Z"/><circle cx="12" cy="13.2" r="3.3"/>'),
  list: svg('<path d="M9 7h11M9 12h11M9 17h11"/><circle cx="4.8" cy="7" r=".9" fill="currentColor"/><circle cx="4.8" cy="12" r=".9" fill="currentColor"/><circle cx="4.8" cy="17" r=".9" fill="currentColor"/>'),
  keys: svg('<rect x="2.8" y="6.5" width="18.4" height="11" rx="1.6"/><path d="M6.5 10h.01M9.5 10h.01M12.5 10h.01M15.5 10h.01M8 14h8"/>'),
  close: svg('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
  download: svg('<path d="M12 4.5v10.5M7.5 10.8 12 15.2l4.5-4.4M5 19.5h14"/>'),
  chevron: svg('<path d="M7 10l5 5 5-5"/>'),
  liftUp: svg('<path d="M12 18V6M7.5 10.5 12 6l4.5 4.5"/>'),
  liftDown: svg('<path d="M12 6v12M7.5 13.5 12 18l4.5-4.5"/>'),
  sliders: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  map: svg('<path d="M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2Z"/><path d="M9 4.5v13M15 6.5v13"/>'),
  mouse: svg('<rect x="7" y="3.5" width="10" height="17" rx="5"/><path d="M12 7v3.2"/>'),
  drag: svg('<path d="M4 12h16M7.5 8.5 4 12l3.5 3.5M16.5 8.5 20 12l-3.5 3.5"/>'),
  target: svg('<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/>'),
  joystick: svg('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.4" fill="currentColor" stroke="none" opacity=".75"/>'),
  north: svg('<path d="M12 3.5 16.2 19 12 16.2 7.8 19Z" fill="currentColor" stroke="none" opacity=".9"/>'),
};
