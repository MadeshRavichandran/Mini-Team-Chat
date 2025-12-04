// frontend/pages/_app.js
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/globals.css'; // keep your custom overrides after Bootstrap
import { useState, useEffect, createContext } from 'react';
import axios from 'axios';

export const UserContext = createContext();

export default function MyApp({ Component, pageProps }) {
  const [user, setUser] = useState(null);
  useEffect(() => {
    async function fetchMe() {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, { withCredentials: true });
        setUser(res.data.user);
      } catch (e) {
        setUser(null);
      }
    }
    fetchMe();
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <Component {...pageProps} />
    </UserContext.Provider>
  );
}
