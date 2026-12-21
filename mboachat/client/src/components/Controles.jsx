export function Bascule({ actif, onChange, libelle }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={actif}
      aria-label={libelle}
      className={`bascule ${actif ? 'bascule-active' : ''}`}
      onClick={() => onChange(!actif)}
    >
      <span className="bascule-pastille" />
    </button>
  );
}

export function Rangee({ icone, titre, detail, onClick, droite, className = '' }) {
  const contenu = (
    <>
      {icone ? <span className="rangee-icone">{icone}</span> : null}
      <span className="rangee-texte">
        <span className="rangee-titre">{titre}</span>
        {detail ? <span className="rangee-detail">{detail}</span> : null}
      </span>
      {droite ? <span className="rangee-droite">{droite}</span> : null}
    </>
  );

  if (!onClick) return <div className={`rangee ${className}`}>{contenu}</div>;

  return (
    <button type="button" className={`rangee ${className}`} onClick={onClick}>
      {contenu}
    </button>
  );
}
