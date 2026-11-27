import { render, screen } from '@testing-library/react';
import Feedback from './Feedback.jsx';

describe('Feedback', () => {
  test('affiche le titre et le texte transmis', () => {
    render(<Feedback variant="empty" title="Aucun magasin">Revenez plus tard.</Feedback>);

    expect(screen.getByText('Aucun magasin')).toBeInTheDocument();
    expect(screen.getByText('Revenez plus tard.')).toBeInTheDocument();
  });

  test('utilise le rôle "alert" pour une erreur', () => {
    render(<Feedback variant="error" title="Échec" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Échec');
  });
});
