import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";

export default function Login({ onLogin, goRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <View style={styles.container}>
      {/* Language */}
      <Text style={styles.language}>English (US)</Text>

      {/* Facebook logo */}
      <Text style={styles.logoText}>facebook</Text>
      {/* Inputs */}
      <TextInput
        placeholder="Mobile number or email"
        placeholderTextColor="#9aa0a6"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Password"
        placeholderTextColor="#9aa0a6"
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {/* Login button */}
      <TouchableOpacity
        style={styles.loginButton}
        onPress={() => onLogin(email, password)}
      >
        <Text style={styles.loginText}>Log in</Text>
      </TouchableOpacity>

      {/* Forgot password */}
      <TouchableOpacity>
        <Text style={styles.forgot}>Forgot password?</Text>
      </TouchableOpacity>

      {/* Spacer */}
      <View style={{ flex: 1 }} />

      {/* Create account */}
      <TouchableOpacity style={styles.createButton} onPress={goRegister}>
        <Text style={styles.createText}>Create new account</Text>
      </TouchableOpacity>

      {/* Meta */}
      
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

  logo: {
    width: 64,
    height: 64,
    alignSelf: "center",
    marginBottom: 40,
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
    marginTop: 16,
  },

  createButton: {
    borderWidth: 1,
    borderColor: "#1877f2",
    borderRadius: 25,
    paddingVertical: 14,
    marginBottom: 64,
  },

  createText: {
    color: "#1877f2",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
  },

  meta: {
    color: "#9aa0a6",
    textAlign: "center",
    marginBottom: 20,
  },
  logoText: {
  color: "#1877f2",
  fontSize: 44,
  fontWeight: "700",
  textAlign: "center",
  marginBottom: 40,
  letterSpacing: -1,
},
});