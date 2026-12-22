import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Image, StyleSheet, View } from "react-native";

interface ProfileAvatarProps {
  uri?: string | null;
  size?: number;
  showGlow?: boolean;
  borderWidth?: number;
}

export function ProfileAvatar({
  uri,
  size = 48,
  showGlow = false,
  borderWidth = 2,
}: ProfileAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const innerSize = size - borderWidth * 2;
  const showPhoto = Boolean(uri) && !imgFailed;
  const iconSize = Math.round(innerSize * 0.54);

  return (
    <View
      style={[
        styles.outer,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth,
        },
        showGlow && styles.glow,
      ]}
    >
      <View
        style={[
          styles.clip,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
          },
        ]}
      >
        {showPhoto ? (
          <Image
            key={uri!}
            source={{ uri: uri! }}
            onError={() => setImgFailed(true)}
            style={{ width: innerSize, height: innerSize }}
            resizeMode="cover"
          />
        ) : (
          <Ionicons name="person-outline" size={iconSize} color="#E6D8FF" />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderColor: "#CFAFFF",
    backgroundColor: "rgba(33, 21, 58, 0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  clip: {
    overflow: "hidden",
    backgroundColor: "#261848",
    alignItems: "center",
    justifyContent: "center",
  },
  glow: {
    shadowColor: "#C59BFF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
  },
});
