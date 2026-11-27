import { createContext, useContext } from 'react';

// Le Context est le "câble" qui permet à n'importe quel composant de lire
// la session sans recevoir l'utilisateur via des props de parent en parent.
export const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans <AuthProvider>.');
  }
  return context;
}
