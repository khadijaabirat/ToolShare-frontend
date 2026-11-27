import { render, screen } from '@testing-library/react';
import StatusBadge from './StatusBadge.jsx';

describe('StatusBadge', () => {
  test('traduit un statut de réservation du backend', () => {
    render(<StatusBadge value="CONFIRMEE" />);
    expect(screen.getByText('Confirmée')).toHaveClass('status-confirmee');
  });

  test('laisse un statut inconnu lisible', () => {
    render(<StatusBadge value="AUTRE" />);
    expect(screen.getByText('AUTRE')).toBeInTheDocument();
  });
});
