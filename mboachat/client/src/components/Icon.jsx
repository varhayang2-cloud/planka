const CHEMINS = {
  message:
    'M20 11.6c0 4.2-3.6 7.6-8 7.6-.9 0-1.8-.1-2.6-.4L4.5 21l1.2-3.6A7.3 7.3 0 0 1 4 11.6C4 7.4 7.6 4 12 4s8 3.4 8 7.6Z',
  actus: '',
  phone:
    'M5 4h3l2 5-2.2 1.4a13 13 0 0 0 5.8 5.8L15 14l5 2v3a2 2 0 0 1-2.2 2A17 17 0 0 1 3 6.2 2 2 0 0 1 5 4Z',
  user: '',
  search: '',
  camera: '',
  more: '',
  plus: 'M12 5v14M5 12h14',
  mic: '',
  paperclip:
    'M19.5 11.5 12 19a4.6 4.6 0 0 1-6.5-6.5l8-8a3.2 3.2 0 0 1 4.5 4.5l-8 8a1.8 1.8 0 0 1-2.5-2.5l7-7',
  image: '',
  video: '',
  file: 'M13.5 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9l-5.5-5.5ZM13.5 3.5V9H19',
  music: '',
  phoneOff: '',
  speaker: '',
  keypad: '',
  chevronLeft: 'm14.5 5-7 7 7 7',
  chevronRight: 'm9.5 5 7 7-7 7',
  check: 'm5 12.5 4.5 4.5L19 7',
  lock: '',
  bell: '',
  globe: '',
  help: '',
  send: 'M4 12 20 4l-7.5 16-2.2-6.3L4 12Z',
  x: 'M6 6l12 12M18 6 6 18',
  play: 'M8 5.5v13l11-6.5-11-6.5Z',
  clock: '',
  arrowUpRight: 'M7 17 17 7M9 7h8v8',
  arrowDownLeft: 'M17 7 7 17M15 17H7V9',
  pencil: 'M4.5 19.5h3.2l9.6-9.6a2.2 2.2 0 0 0-3.2-3.2L4.5 16.3v3.2Z',
  trash: 'M5 7h14M9 7V5h6v2M7.5 7l.9 12h7.2l.9-12',
  logout: 'M15 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h9M16 8l4 4-4 4M10 12h10',
  contacts: '',
  volume: '',
};

function Contenu({ nom }) {
  switch (nom) {
    case 'actus':
      return (
        <>
          <circle cx="12" cy="12" r="8.6" strokeDasharray="3.2 3.6" />
          <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
        </>
      );
    case 'user':
      return (
        <>
          <circle cx="12" cy="8" r="3.6" />
          <path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" />
        </>
      );
    case 'contacts':
      return (
        <>
          <rect x="4.5" y="3.5" width="15" height="17" rx="2.5" />
          <circle cx="12" cy="10" r="2.6" />
          <path d="M8.2 17a3.8 3.8 0 0 1 7.6 0" />
        </>
      );
    case 'search':
      return (
        <>
          <circle cx="11" cy="11" r="6.4" />
          <path d="m16 16 4 4" />
        </>
      );
    case 'camera':
      return (
        <>
          <path d="M3.5 8.6a2 2 0 0 1 2-2h1.7l1.3-2h6.9l1.3 2h1.8a2 2 0 0 1 2 2v8.4a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V8.6Z" />
          <circle cx="12" cy="12.6" r="3.3" />
        </>
      );
    case 'more':
      return (
        <>
          <circle cx="12" cy="5.6" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="12" cy="18.4" r="1.5" fill="currentColor" stroke="none" />
        </>
      );
    case 'mic':
      return (
        <>
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
        </>
      );
    case 'image':
      return (
        <>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2.6" />
          <circle cx="8.6" cy="9.6" r="1.5" />
          <path d="m4.5 17 4.6-4.6 3.4 3.4 3-2.6 4.5 4" />
        </>
      );
    case 'video':
      return (
        <>
          <rect x="2.6" y="6.5" width="12.4" height="11" rx="2.6" />
          <path d="m15 11 6-3.6v9.2L15 13" />
        </>
      );
    case 'music':
      return (
        <>
          <circle cx="7" cy="17" r="2.6" />
          <circle cx="18" cy="15" r="2.6" />
          <path d="M9.6 17V7.4L20.4 5.2V15" />
        </>
      );
    case 'phoneOff':
      return (
        <>
          <path d="M5 4h3l2 5-2.2 1.4a13 13 0 0 0 5.8 5.8L15 14l5 2v3a2 2 0 0 1-2.2 2A17 17 0 0 1 3 6.2 2 2 0 0 1 5 4Z" />
          <path d="M3.5 3.5 20 20" />
        </>
      );
    case 'speaker':
      return (
        <>
          <path d="M4 9.5h3L12 5v14l-5-4.5H4v-5Z" />
          <path d="M15.8 9a4.4 4.4 0 0 1 0 6M18.6 6.4a8.2 8.2 0 0 1 0 11.2" />
        </>
      );
    case 'volume':
      return (
        <>
          <path d="M4 9.5h3L12 5v14l-5-4.5H4v-5Z" />
          <path d="M15.8 9a4.4 4.4 0 0 1 0 6" />
        </>
      );
    case 'keypad':
      return (
        <>
          <circle cx="7" cy="6.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="12" cy="6.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="17" cy="6.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="7" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="17" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="7" cy="17.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="12" cy="17.5" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="17" cy="17.5" r="1.4" fill="currentColor" stroke="none" />
        </>
      );
    case 'lock':
      return (
        <>
          <rect x="4.6" y="10.4" width="14.8" height="9.6" rx="2.6" />
          <path d="M8.2 10.4V8a3.8 3.8 0 0 1 7.6 0v2.4" />
        </>
      );
    case 'bell':
      return (
        <>
          <path d="M6.5 10.2a5.5 5.5 0 0 1 11 0c0 4 1.5 5.4 1.5 5.4H5s1.5-1.4 1.5-5.4Z" />
          <path d="M10 19a2 2 0 0 0 4 0" />
        </>
      );
    case 'globe':
      return (
        <>
          <circle cx="12" cy="12" r="8.6" />
          <path d="M3.4 12h17.2M12 3.4c2.6 2.4 2.6 14.8 0 17.2-2.6-2.4-2.6-14.8 0-17.2Z" />
        </>
      );
    case 'help':
      return (
        <>
          <circle cx="12" cy="12" r="8.6" />
          <path d="M9.6 9.5a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1.1 1-1.1 1.8" />
          <circle cx="12" cy="16.9" r="0.95" fill="currentColor" stroke="none" />
        </>
      );
    case 'clock':
      return (
        <>
          <circle cx="12" cy="12" r="8.6" />
          <path d="M12 7.4V12l3.2 2" />
        </>
      );
    default:
      return null;
  }
}

export default function Icon({ nom, taille = 22, epaisseur = 1.7, className = '' }) {
  return (
    <svg
      className={`icone ${className}`}
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={epaisseur}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <Contenu nom={nom} />
      {CHEMINS[nom] ? <path d={CHEMINS[nom]} /> : null}
    </svg>
  );
}
