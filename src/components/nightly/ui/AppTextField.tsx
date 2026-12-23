import {
  AUTH_COLORS,
  AUTH_FONTS,
  AUTH_RADIUS,
} from "@/constants/onboarding-auth-theme";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

interface AppTextFieldProps extends Omit<TextInputProps, "style"> {
  label: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  isPassword?: boolean;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export function AppTextField({
  label,
  leftIcon,
  isPassword = false,
  error,
  containerStyle,
  onFocus,
  onBlur,
  ...inputProps
}: AppTextFieldProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(isPassword);

  const borderColor = error
    ? AUTH_COLORS.inputBorderError
    : focused
      ? AUTH_COLORS.inputBorderFocused
      : AUTH_COLORS.inputBorder;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.field,
          {
            borderColor,
            backgroundColor: focused
              ? AUTH_COLORS.inputBgFocused
              : AUTH_COLORS.inputBg,
          },
        ]}
      >
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color={focused ? AUTH_COLORS.textLink : AUTH_COLORS.inputIcon}
            style={styles.leftIcon}
          />
        ) : null}

        <TextInput
          placeholderTextColor={AUTH_COLORS.inputPlaceholder}
          selectionColor={AUTH_COLORS.textLink}
          secureTextEntry={isPassword ? hidden : false}
          autoCorrect={false}
          {...inputProps}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.input,
            !leftIcon && styles.inputNoLeftIcon,
            isPassword && styles.inputWithRightIcon,
          ]}
        />

        {isPassword ? (
          <TouchableOpacity
            onPress={() => setHidden((prev) => !prev)}
            hitSlop={10}
            style={styles.eyeBtn}
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
          >
            <Ionicons
              name={hidden ? "eye-outline" : "eye-off-outline"}
              size={19}
              color={AUTH_COLORS.inputIcon}
            />
          </TouchableOpacity>
        ) : null}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },
  label: {
    fontFamily: AUTH_FONTS.semiBold,
    fontSize: 12,
    color: AUTH_COLORS.label,
    marginBottom: 7,
    letterSpacing: 0.2,
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    height: 50,
    borderRadius: AUTH_RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontFamily: AUTH_FONTS.regular,
    fontSize: 14,
    color: AUTH_COLORS.inputText,
    paddingVertical: 0,
    height: "100%",
  },
  inputNoLeftIcon: {
    paddingLeft: 0,
  },
  inputWithRightIcon: {
    paddingRight: 6,
  },
  eyeBtn: {
    padding: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontFamily: AUTH_FONTS.medium,
    fontSize: 11.5,
    color: AUTH_COLORS.errorText,
    marginTop: 5,
    marginLeft: 2,
  },
});
