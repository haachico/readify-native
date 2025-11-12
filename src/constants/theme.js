// Tumblr-inspired theme for Readify app

export const colors = {
  // Background colors
  primary: '#001935',        // Main dark background
  secondary: '#00243a',      // Card/section background
  tertiary: '#161b22',       // Input/darker elements
  
  // Text colors
  textPrimary: '#ffffff',    // Main white text
  textSecondary: '#b8bcc6',  // Secondary gray text
  textMuted: '#7c8591',      // Muted text
  
  // Accent colors
  accent: '#00cf35',         // Tumblr signature blue
  accentLight: '#00b8ff',    // Lighter blue
  danger: '#ff492f',         // Tumblr red (alerts, delete)
  success: '#28a745',        // Success green
  warning: '#ffc107',        // Warning yellow
  
  // Border and divider colors
  border: '#30363d',         // Subtle borders
  borderLight: '#21262d',    // Lighter borders
  
  // Component specific
  inputBg: '#161b22',        // Input background
  buttonDisabled: '#30363d', // Disabled button
  shadow: '#000000',         // Shadow color
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 15,
  lg: 20,
  xl: 30,
  xxl: 40,
};

export const borderRadius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
};

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 24,
  xxl: 28,
  xxxl: 32,
};

export const fontWeight = {
  normal: '400',
  medium: '500',
  semiBold: '600',
  bold: '700',
};

// Common component styles
export const globalStyles = {
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  
  card: {
    backgroundColor: colors.secondary,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    margin: spacing.md,
  },
  
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: fontSize.md,
    backgroundColor: colors.inputBg,
    color: colors.textPrimary,
  },
  
  button: {
    backgroundColor: colors.accent,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  
  buttonDisabled: {
    backgroundColor: colors.buttonDisabled,
  },
  
  buttonText: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semiBold,
  },
  
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semiBold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  
  headerTitle: {
    fontSize: fontSize.xxxl,
    fontWeight: fontWeight.bold,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  
  subtitle: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
  },
};

export default {
  colors,
  spacing,
  borderRadius,
  fontSize,
  fontWeight,
  globalStyles,
};