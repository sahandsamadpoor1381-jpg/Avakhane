import React from 'react';

// Small local icon set: no runtime icon library or external assets required.
const shapes = {
  play: <path d="m8 5 11 7-11 7V5Z" fill="currentColor" stroke="none" />,
  pause: <><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /></>,
  previous: <><path d="M6 5v14" /><path d="m19 6-10 6 10 6V6Z" fill="currentColor" stroke="none" /></>,
  next: <><path d="M18 5v14" /><path d="m5 6 10 6-10 6V6Z" fill="currentColor" stroke="none" /></>,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  headphones: <><path d="M3 14v-3a9 9 0 0 1 18 0v3" /><rect x="3" y="13" width="4" height="7" rx="2" /><rect x="17" y="13" width="4" height="7" rx="2" /></>,
  music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
  mic: <><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  heart: <path d="M20.8 8.6c0 4.3-8.8 10.1-8.8 10.1S3.2 12.9 3.2 8.6A5 5 0 0 1 12 5.8a5 5 0 0 1 8.8 2.8Z" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  logout: <><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5" /><path d="m14 16 4-4-4-4m4 4H8" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  upload: <><path d="M12 16V4m-5 5 5-5 5 5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></>,
  edit: <><path d="m4 17 11-11 3 3-11 11-4 1 1-4ZM14 7l3 3" /><path d="M13 20h7" /></>,
  trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6" /></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  filter: <><path d="M4 7h16M7 12h10M10 17h4" /></>,
  repeat: <><path d="m17 2 4 4-4 4M3 11V8a2 2 0 0 1 2-2h16M7 22l-4-4 4-4m14-1v3a2 2 0 0 1-2 2H3" /></>,
  repeatOne: <><path d="m17 2 4 4-4 4M3 11V8a2 2 0 0 1 2-2h16M7 22l-4-4 4-4m14-1v3a2 2 0 0 1-2 2H3" /><path d="M12 10v5m-2-3 2-2" /></>,
  volume: <><path d="M4 10h4l5-4v12l-5-4H4v-4Z" /><path d="M16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12" /></>,
  mute: <><path d="M4 10h4l5-4v12l-5-4H4v-4Z" /><path d="m17 9 5 6m0-6-5 6" /></>,
  list: <><path d="M9 6h12M9 12h12M9 18h12M3 6h2M3 12h2M3 18h2" /></>,
  check: <path d="m4 12 5 5L20 6" />,
  arrowLeft: <path d="m14 5-7 7 7 7M7 12h14" />,
  arrowRight: <path d="m10 5 7 7-7 7M17 12H3" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l4 2" /></>,
  sparkles: <><path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2L12 2Z" /></>,
  skipForward: <><path d="m5 5 10 7-10 7V5Z" fill="currentColor" stroke="none" /><path d="M19 5v14" /></>,
  sliders: <><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor" stroke="none"/><circle cx="16" cy="17" r="2" fill="currentColor" stroke="none"/></>,
  arrowUpRight: <><path d="M7 17 17 7M8 7h9v9"/></>,
  disc: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/></>,
  folder: <path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 11h18"/></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
};

export default function Icon({ name, size = 20, className = '', ...props }) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>{shapes[name] || shapes.music}</svg>;
}
