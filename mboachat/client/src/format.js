export function formaterHeure(iso, locale = 'fr-FR') {
  if (!iso) return '';
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(
    new Date(iso),
  );
}

function estLeMemeJour(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formaterDateListe(iso, locale, t) {
  if (!iso) return '';
  const date = new Date(iso);
  const aujourdhui = new Date();
  const hier = new Date();
  hier.setDate(hier.getDate() - 1);

  if (estLeMemeJour(date, aujourdhui)) return formaterHeure(iso, locale);
  if (estLeMemeJour(date, hier)) return t('hier');
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' }).format(date);
}

export function formaterDateComplete(iso, locale) {
  if (!iso) return '';
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function formaterDuree(secondes) {
  const total = Math.max(0, Math.round(secondes || 0));
  const minutes = Math.floor(total / 60);
  const reste = total % 60;
  return { minutes, secondes: reste };
}

export function dureeTexte(secondes) {
  const { minutes, secondes: reste } = formaterDuree(secondes);
  return `${minutes} min ${String(reste).padStart(2, '0')} s`;
}

export function depuis(iso, locale, t) {
  if (!iso) return '';
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return t('aujourdhui');
  if (minutes < 60) return `${minutes} min`;
  const heures = Math.round(minutes / 60);
  if (heures < 24) return `${heures} h`;
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' }).format(
    new Date(iso),
  );
}
