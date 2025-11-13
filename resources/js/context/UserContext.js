import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import axios from 'axios';

const UserContext = createContext({ user: null, setUser: () => {}, refreshUser: async () => {} });

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const refreshUser = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) { setUser(null); return; }
      const res = await axios.get('/me', { headers: { Authorization: `Bearer ${token}` } });
      setUser(res.data);
    } catch (e) {
      // ignore errors; likely unauthenticated
    }
  }, []);

  useEffect(() => { refreshUser(); }, [refreshUser]);

  return (
    <UserContext.Provider value={{ user, setUser, refreshUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
