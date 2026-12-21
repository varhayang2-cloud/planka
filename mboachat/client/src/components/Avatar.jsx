export function Avatar({ nom, photo, taille = 48, anneau = false, vu = true, className = '' }) {
  const initiales = (nom || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((mot) => mot.charAt(0))
    .join('')
    .toUpperCase();

  return (
    <span
      className={`avatar ${anneau ? 'avatar-anneau' : ''} ${anneau && vu ? 'avatar-anneau-vu' : ''} ${className}`}
      style={{ '--taille': `${taille}px` }}
    >
      {photo ? (
        <img src={photo} alt="" />
      ) : initiales ? (
        <span className="avatar-initiales" aria-hidden="true">
          {initiales}
        </span>
      ) : null}
    </span>
  );
}

export function AvatarMoi({ taille = 64, children }) {
  return (
    <span className="avatar-moi" style={{ '--taille': `${taille}px` }}>
      {children}
    </span>
  );
}
