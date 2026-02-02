import React, { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import Login from "./src/screens/Login";
import Register from "./src/screens/Register";
import Home from "./src/screens/Home";

const API_URL = "http://localhost:3000/v1/auth";

export default function App() {
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);
  const [screen, setScreen] = useState("login");

  useEffect(() => {
    (async () => {
      const savedToken = await AsyncStorage.getItem("token");
      if (savedToken) setToken(savedToken);
      setLoading(false);
    })();
  }, []);

  const login = async (email, password) => {
    const res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (data.tokens?.access?.token) {
      await AsyncStorage.setItem("token", data.tokens.access.token);
      setToken(data.tokens.access.token);
    } else {
      alert("Login failed");
    }
  };

  const register = async (name, email, password) => {
    const res = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();
    if (data.tokens?.access?.token) {
      await AsyncStorage.setItem("token", data.tokens.access.token);
      setToken(data.tokens.access.token);
    } else {
      alert("Register failed");
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem("token");
    setToken(null);
    setScreen("login");
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (token) {
    return <Home token={token} onLogout={logout} />;
  }

  if (screen === "register") {
    return <Register onRegister={register} goLogin={() => setScreen("login")} />;
  }

  return <Login onLogin={login} goRegister={() => setScreen("register")} />;
}