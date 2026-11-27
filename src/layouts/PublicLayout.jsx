import { Outlet } from 'react-router-dom';
import Header from '../components/Header.jsx';

// Un layout est une "coquille" commune à plusieurs pages.
// <Outlet /> est l'endroit où React Router insère la page enfant.
export default function PublicLayout() {
  return (
    <div className="app-shell">
      <Header />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
