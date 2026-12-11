import { supabase } from "@/supabase";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function AuthScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleAuth = async () => {
    setErrorMsg("");
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setErrorMsg("Email dan password wajib diisi.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setErrorMsg("Format email tidak valid (contoh: budi@gmail.com).");
      return;
    }

    if (cleanPassword.length < 6) {
      setErrorMsg("Password minimal harus 6 karakter.");
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password: password.trim(),
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password.trim(),
        });
        if (error) throw error;
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat masuk.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.card}>
        <Text style={styles.title}>🌙 Nightly Routine</Text>
        <Text style={styles.subtitle}>
          {isRegister
            ? "Buat akun baru untuk menyimpan rutinitas"
            : "Masuk ke akunmu"}
        </Text>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <TextInput
          style={styles.input}
          placeholder="Email (contoh: budi@gmail.com)"
          placeholderTextColor="#888"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Password (minimal 6 karakter)"
          placeholderTextColor="#888"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleAuth}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              {isRegister ? "Daftar Akun" : "Masuk"}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            setIsRegister(!isRegister);
            setErrorMsg("");
            setEmail("");
            setPassword("");
          }}
        >
          <Text style={styles.switchText}>
            {isRegister
              ? "Sudah punya akun? Masuk di sini"
              : "Belum punya akun? Daftar sekarang"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D0E15",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#171926",
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#26293D",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#A0A5C0",
    textAlign: "center",
    marginBottom: 20,
  },
  errorText: {
    backgroundColor: "rgba(239, 68, 68, 0.15)",
    color: "#F87171",
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
    fontSize: 13,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#0D0E15",
    color: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#2E324B",
    borderRadius: 10,
    padding: 14,
    marginBottom: 14,
    fontSize: 15,
  },
  button: {
    backgroundColor: "#6C5CE7",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 4,
    marginBottom: 16,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  switchText: {
    color: "#A29BFE",
    textAlign: "center",
    fontSize: 14,
  },
});
