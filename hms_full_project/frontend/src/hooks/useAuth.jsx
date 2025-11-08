import React, { createContext, useContext, useState, useEffect } from 'react'
import api from '../utils/api'
import { connectSocket } from '../utils/socket'

const AuthContext = createContext(null)

export function AuthProvider({ children }){
  const [user, setUser] = useState(null)
  useEffect(()=>{
    const raw = localStorage.getItem('hms_user');
    if(raw) setUser(JSON.parse(raw));
  },[]);
  const login = async (email,password) => {
    const res = await api.post('/auth/login',{ email, password });
    const { token, user } = res.data;
    api.setToken(token);
      try{ connectSocket(token); }catch(e){ console.warn('socket connect failed', e); }
    setUser(user);
    localStorage.setItem('hms_user', JSON.stringify(user));
    localStorage.setItem('hms_token', token);
    return user;
  };
  const logout = () => {
    setUser(null);
    localStorage.removeItem('hms_user');
    localStorage.removeItem('hms_token');
    api.setToken(null);
  };
  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext);
