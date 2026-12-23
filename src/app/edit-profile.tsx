import { AppTextField } from "@/components/nightly/ui/AppTextField";
import { NightBackground } from "@/components/nightly/ui/NightBackground";
import { PrimaryButton } from "@/components/nightly/ui/PrimaryButton";
import { ProfileAvatar } from "@/components/nightly/ui/ProfileAvatar";
import {
  AUTH_COLORS,
  AUTH_FONTS,
  AUTH_RADIUS,
  AUTH_SPACE,
} from "@/constants/onboarding-auth-theme";
import { useUserProfile } from "@/store/profile-store";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditProfileScreen() {
  const { nickname, email, avatarUri, updateProfile } = useUserProfile();
  const [nameInput, setNameInput] = useState(nickname);
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(
    avatarUri,
  );
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  const handlePickPhoto = async () => {
    setErrorMsg("");
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        setSelectedAvatar(result.assets[0].uri);
      }
    } catch {
      setErrorMsg("Could not open photo library. Please try again.");
    }
  };

  const handleSave = async () => {
    if (savingRef.current || saving) return;
    setErrorMsg("");

    const cleanName = nameInput.trim();
    if (!cleanName) {
      setErrorMsg("Nickname is required.");
      return;
    }
    if (cleanName.length < 2) {
      setErrorMsg("Nickname must be at least 2 characters.");
      return;
    }
    if (cleanName.length > 32) {
      setErrorMsg("Nickname must be 32 characters or fewer.");
      return;
    }

    savingRef.current = true;
    setSaving(true);
    try {
      const res = await updateProfile({
        nickname: cleanName,
        avatarUri: selectedAvatar,
      });
      if (!res.ok) {
        setErrorMsg(res.error || "Failed to save profile changes.");
        return;
      }
      router.navigate("/profile");
    } finally {
      setSaving(false);
      savingRef.current = false;
    }
  };

  return (
    <NightBackground starDensity="subtle">
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.navigate("/profile")}
            hitSlop={12}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Back to Profile"
          >
            <Ionicons name="chevron-back" size={24} color={AUTH_COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <View style={styles.headerSpacer} />
        </View>

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.avatarBlock}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => void handlePickPhoto()}
                accessibilityRole="button"
                accessibilityLabel="Change profile photo"
              >
                <ProfileAvatar
                  key={selectedAvatar ?? "default"}
                  uri={selectedAvatar}
                  size={116}
                  showGlow
                  borderWidth={2.5}
                />
                <View style={styles.cameraBadge}>
                  <Ionicons
                    name="camera-outline"
                    size={17}
                    color={AUTH_COLORS.btnText}
                  />
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => void handlePickPhoto()}
                hitSlop={8}
                style={styles.changePhotoBtn}
              >
                <Text style={styles.changePhotoText}>Change Photo</Text>
              </TouchableOpacity>

              {selectedAvatar ? (
                <TouchableOpacity
                  onPress={() => setSelectedAvatar(null)}
                  hitSlop={8}
                >
                  <Text style={styles.removePhotoText}>
                    Use default profile icon
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {errorMsg ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            <View style={styles.form}>
              <AppTextField
                label="Nickname"
                placeholder="Enter your nickname"
                leftIcon="person-outline"
                autoCapitalize="words"
                maxLength={32}
                value={nameInput}
                onChangeText={(val) => {
                  setNameInput(val);
                  if (errorMsg) setErrorMsg("");
                }}
                returnKeyType="done"
              />

              <View>
                <Text style={styles.readOnlyLabel}>Email</Text>
                <View style={styles.readOnlyField}>
                  <Ionicons
                    name="mail-outline"
                    size={18}
                    color={AUTH_COLORS.textMuted}
                    style={styles.readOnlyIcon}
                  />
                  <Text
                    style={styles.readOnlyValue}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {email || "—"}
                  </Text>
                  <Ionicons
                    name="lock-closed-outline"
                    size={16}
                    color={AUTH_COLORS.textMuted}
                  />
                </View>
                <Text style={styles.readOnlyHint}>
                  Email address is tied to your account and cannot be edited.
                </Text>
              </View>
            </View>

            <PrimaryButton
              title="Save"
              onPress={() => void handleSave()}
              loading={saving}
              style={styles.saveBtn}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </NightBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  header: {
    height: 48,
    paddingHorizontal: AUTH_SPACE.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: AUTH_FONTS.bold,
    fontSize: 18,
    color: AUTH_COLORS.textTitle,
  },
  headerSpacer: { width: 40 },
  scroll: {
    paddingHorizontal: AUTH_SPACE.xl,
    paddingTop: AUTH_SPACE.xl,
    paddingBottom: 96,
  },
  avatarBlock: {
    alignItems: "center",
    marginBottom: AUTH_SPACE.xxl,
  },
  cameraBadge: {
    position: "absolute",
    right: 2,
    bottom: 2,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: AUTH_COLORS.btnGradStart,
    borderWidth: 2,
    borderColor: AUTH_COLORS.bgTop,
    alignItems: "center",
    justifyContent: "center",
  },
  changePhotoBtn: { marginTop: AUTH_SPACE.md },
  changePhotoText: {
    fontFamily: AUTH_FONTS.semiBold,
    fontSize: 13.5,
    color: AUTH_COLORS.textLink,
  },
  removePhotoText: {
    fontFamily: AUTH_FONTS.regular,
    fontSize: 12,
    color: AUTH_COLORS.textMuted,
    marginTop: 6,
  },
  errorBox: {
    backgroundColor: AUTH_COLORS.errorBg,
    borderWidth: 1,
    borderColor: AUTH_COLORS.errorBorder,
    borderRadius: AUTH_RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: AUTH_SPACE.base,
  },
  errorText: {
    fontFamily: AUTH_FONTS.medium,
    fontSize: 12,
    color: AUTH_COLORS.errorText,
  },
  form: { gap: AUTH_SPACE.lg },
  readOnlyLabel: {
    fontFamily: AUTH_FONTS.semiBold,
    fontSize: 12,
    color: AUTH_COLORS.label,
    marginBottom: 7,
    letterSpacing: 0.2,
  },
  readOnlyField: {
    height: 50,
    borderRadius: AUTH_RADIUS.md,
    borderWidth: 1,
    borderColor: "rgba(182, 150, 255, 0.16)",
    backgroundColor: "rgba(24, 15, 44, 0.56)",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  readOnlyIcon: { marginRight: 10 },
  readOnlyValue: {
    flex: 1,
    fontFamily: AUTH_FONTS.regular,
    fontSize: 14,
    color: AUTH_COLORS.textBody,
  },
  readOnlyHint: {
    fontFamily: AUTH_FONTS.regular,
    fontSize: 11.5,
    color: AUTH_COLORS.textMuted,
    marginTop: 6,
  },
  saveBtn: { marginTop: AUTH_SPACE.xxl },
});
