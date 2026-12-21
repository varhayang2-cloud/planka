export default function Feuille({ titre, onFermer, children, className = '' }) {
  return (
    <div className="voile" role="presentation" onClick={onFermer}>
      <div
        className={`feuille ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={titre || ''}
        onClick={(evenement) => evenement.stopPropagation()}
      >
        <span className="feuille-poignee" aria-hidden="true" />
        {titre ? <h2 className="feuille-titre">{titre}</h2> : null}
        {children}
      </div>
    </div>
  );
}
