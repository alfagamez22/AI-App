// Stark Minimalistic Brutalist Black & White Theme for React Native
export const theme = {
  colors: {
    background: '#000000',       // Pure black
    surface: '#000000',          // Pure black cards
    surfaceElevated: '#121212',  // Stark dark gray for hover/active inputs
    border: '#FFFFFF',           // Thick solid white border
    borderMuted: '#404040',      // Solid dark gray border
    
    // Monochrome Flat Fills (Replacing Gradients)
    gradients: {
      primary: ['#FFFFFF', '#FFFFFF'],      // Flat white
      secondary: ['#FFFFFF', '#A3A3A3'],    // White to Silver flat
      success: ['#FFFFFF', '#FFFFFF'],      // Stark white
      glass: ['#000000', '#000000'],        // Solid black
      darkGlass: ['#000000', '#000000'],    // Solid black
      stats: ['#000000', '#000000'],
    },

    // UI Flat Accents
    accent: '#FFFFFF',
    accentMuted: '#A3A3A3',
    rose: '#FFFFFF',
    amber: '#FFFFFF',
    cyan: '#FFFFFF',
    emerald: '#FFFFFF',
    
    // Text Colors (Absolute Monochrome)
    textPrimary: '#FFFFFF',
    textSecondary: '#A3A3A3',    // Stark gray
    textMuted: '#737373',        // Darker gray
    textAccent: '#FFFFFF',
  },

  fonts: {
    sans: 'System',
    mono: 'Courier New',
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },

  radius: {
    sm: 0,                       // Raw brutalist absolute sharp corners!
    md: 0,
    lg: 0,
    xl: 0,
  },

  shadows: {
    // Brutalist hard offset blocky shadows with 0 blur and 100% opacity
    brutalistWhite: {
      shadowColor: '#FFFFFF',
      shadowOffset: { width: 4, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 6,
    },
    brutalistGray: {
      shadowColor: '#404040',
      shadowOffset: { width: 4, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 4,
    },
    purpleGlow: {
      shadowColor: '#FFFFFF',
      shadowOffset: { width: 4, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 6,
    },
    cyanGlow: {
      shadowColor: '#FFFFFF',
      shadowOffset: { width: 4, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 6,
    },
    glassShadow: {
      shadowColor: '#FFFFFF',
      shadowOffset: { width: 4, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 6,
    }
  }
};

export default theme;
