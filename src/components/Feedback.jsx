// Petit composant réutilisable pour les états : chargement, erreur, liste vide.
export default function Feedback({ variant = 'info', title, children, action }) {
  return (
    <div className={`feedback feedback-${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
