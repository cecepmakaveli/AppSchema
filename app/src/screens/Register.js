import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

export default function Register({ onRegister, goLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <View style={styles.container}>
      {/* Language */}
      <Text style={styles.language}>English (US)</Text>

      {/* Logo text */}
      <Text style={styles.logoText}>facebook</Text>

      {/* Name */}
      <TextInput
        placeholder="Full name"
        placeholderTextColor="#9aa0a6"
        style={styles.input}
        value={name}
        onChangeText={setName}
      />

      {/* Email */}
      <TextInput
        placeholder="Email address"
        placeholderTextColor="#9aa0a6"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      {/* Password */}
      <TextInput
        placeholder="Password"
        placeholderTextColor="#9aa0a6"
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {/* Register button */}
      <TouchableOpacity
        style={styles.loginButton}
        onPress={() => {
          if (!name || !email || !password) {
            alert("All fields are required");
            return;
          }

          onRegister(name, email, password);
        }}
      >
        <Text style={styles.loginText}>Sign up</Text>
      </TouchableOpacity>

      {/* Back to login */}
      <TouchableOpacity onPress={goLogin}>
        <Text style={styles.forgot}>Already have an account?</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f1a20",
    paddingHorizontal: 24,
    paddingTop: 60,
  },

  language: {
    color: "#9aa0a6",
    textAlign: "center",
    marginBottom: 40,
  },

  logoText: {
    color: "#1877f2",
    fontSize: 44,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 40,
    letterSpacing: -1,
  },

  input: {
    backgroundColor: "#1c2b33",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    color: "#fff",
    fontSize: 16,
  },

  loginButton: {
    backgroundColor: "#1877f2",
    borderRadius: 25,
    paddingVertical: 14,
    marginTop: 8,
  },

  loginText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
  },

  forgot: {
    color: "#1877f2",
    textAlign: "center",
    marginTop: 24,
  },
});