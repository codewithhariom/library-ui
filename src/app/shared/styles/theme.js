import { createTheme } from "@mui/material/styles";

export default createTheme({
  palette: {
    primary: { main: "#13746c", dark: "#0e5a54" },
    secondary: { main: "#50646f" },
    background: { default: "#f2f5f6", paper: "#ffffff" },
    text: { primary: "#192b34", secondary: "#50646f" },
    divider: "#dce5e8",
    error: { main: "#a22f3c" },
    warning: { main: "#8a5816" },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: 'var(--font-sans)',
    h4: { fontWeight: 750, letterSpacing: "-0.035em" },
    h5: { fontWeight: 730, letterSpacing: "-0.025em" },
    h6: { fontWeight: 680, letterSpacing: "-0.015em" },
    button: { textTransform: "none", fontWeight: 650 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 40, paddingInline: 14, textTransform: "none" },
      },
    },
    MuiTextField: { defaultProps: { size: "small", variant: "outlined" } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { backgroundColor: "#fff" },
        notchedOutline: { borderColor: "#cbd8dc" },
      },
    },
    MuiPaper: { styleOverrides: { outlined: { borderColor: "#dce5e8" } } },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 16, padding: 6, border: "1px solid #dce5e8" },
      },
    },
    MuiAlert: { styleOverrides: { root: { alignItems: "center", borderRadius: 10 } } },
    MuiMenu: { styleOverrides: { paper: { border: "1px solid #dce5e8", boxShadow: "0 8px 28px rgb(23 50 59 / 12%)" } } },
  },
});
