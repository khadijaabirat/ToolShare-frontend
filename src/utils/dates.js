// Le champ <input type="datetime-local"> attend "AAAA-MM-JJTHH:mm" (heure locale).
export function toDateTimeLocal(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// Date de fin calculée pour le récapitulatif (le serveur la recalcule aussi).
export function addHours(dateString, hours) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(date.getTime() + Number(hours) * 60 * 60 * 1000);
}
