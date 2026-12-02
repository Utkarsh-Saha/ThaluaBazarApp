import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TextInputProps,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { COLORS, FONT_FAMILY, RADIUS } from '../../constants/theme';

interface InputProps extends TextInputProps {
  label?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

/**
 * Standardized Pure White input field with Border Grey resting state and Forest Green focus state.
 */
export const Input: React.FC<InputProps> = ({
  label,
  leftIcon,
  rightElement,
  error,
  containerStyle,
  style,
  onFocus,
  onBlur,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={containerStyle}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View
        style={[
          styles.wrapper,
          isFocused && styles.wrapperFocused,
          error ? styles.wrapperError : null,
        ]}
      >
        {leftIcon ? <View style={styles.leftIcon}>{leftIcon}</View> : null}
        <TextInput
          {...props}
          placeholderTextColor={COLORS.textMuted}
          style={[styles.input, style]}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
        />
        {rightElement ? <View style={styles.rightElement}>{rightElement}</View> : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    minHeight: 48,
  },
  wrapperFocused: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  wrapperError: {
    borderColor: COLORS.error,
  },
  leftIcon: {
    marginRight: 10,
  },
  rightElement: {
    marginLeft: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 10,
    ...(FONT_FAMILY.sans ? { fontFamily: FONT_FAMILY.sans } : {}),
  },
  errorText: {
    fontSize: 11,
    color: COLORS.error,
    marginTop: 4,
    fontWeight: '600',
  },
});
