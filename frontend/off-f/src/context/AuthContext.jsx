import { createContext, useState, useEffect } from "react";
import { getCurrentUser } from "../services/authService";
export const AuthContext = createContext();

export function AuthProvider({ children }) {
  // this function use in main.jsx , all component come as childern argument and return with user
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  //get user form backend
  useEffect(() => {
    async function checkAuth() {
      try {
        const data = await getCurrentUser();
        setUser(data.user);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, []);
  return (
    <AuthContext.Provider value={{ user, setUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
