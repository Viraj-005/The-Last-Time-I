import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useAppTheme } from '../theme';

interface StatusDotProps {
  status: 'green' | 'yellow' | 'red';
  size?: number;
}

export const StatusDot: React.FC<StatusDotProps> = ({ status, size = 9 }) => {
  const { colors } = useAppTheme();

  let backgroundColor = colors.statusGreen;
  if (status === 'yellow') backgroundColor = colors.statusYellow;
  if (status === 'red') backgroundColor = colors.statusRed;

  return (
    <View
      style={[
        styles.dot,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
        },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  dot: {
    // Basic styling, overridden by props
  },
});
