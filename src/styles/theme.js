import { createTheme } from '@mui/material/styles'

// Material UI theme used by the whole app
const theme = createTheme({
  palette: {
    mode: 'light',
    // Every color used for text or icons reaches WCAG AA contrast (4.5:1) on white and on the page background
    primary: { main: '#1565c0' }, // 5.8:1
    secondary: { main: '#00695c' }, // 6.6:1
    info: { main: '#01579b' }, // 7.4:1 (MUI default 3.9:1)
    warning: { main: '#a74c00' }, // 5.7:1 (MUI default 3.1:1)
    success: { main: '#1b5e20' }, // 7.9:1
    background: { default: '#f4f6fa' },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Inter", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    // Visible keyboard focus on every interactive element
    MuiCssBaseline: {
      styleOverrides: {
        ':focus-visible': { outline: '3px solid #1565c0', outlineOffset: 2 },
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: { '&.Mui-focusVisible': { outline: '3px solid #1565c0', outlineOffset: 2 } },
      },
    },
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiTextField: { defaultProps: { fullWidth: true, size: 'medium' } },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: 14 } } },
    MuiTableCell: { styleOverrides: { head: { fontWeight: 600, whiteSpace: 'nowrap' } } },
  },
})

export default theme
