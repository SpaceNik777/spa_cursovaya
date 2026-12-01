// Кастомная тема MUI: единые цвета, шрифт и формы для всего приложения.
// ThemeProvider в App.tsx раздаёт эту тему всем компонентам,
// поэтому любое изменение здесь меняет вид всего сайта сразу.

import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    // Основной цвет — кнопки, ссылки, акценты; dark/light — оттенки для hover
    primary: {
      main: '#1a73e8',
      dark: '#1557b0',
      light: '#6b9df3',
    },
    // Вторичный — для второстепенных акцентов
    secondary: {
      main: '#f4511e',
    },
    // Фон страницы — светло-серый, карточки — белые (типичный для магазинов)
    background: {
      default: '#f4f6fb',
      paper: '#ffffff',
    },
  },
  // Глобальные скругления углов компонентов
  shape: {
    borderRadius: 10,
  },
  typography: {
    // Шрифт подключён через <link> в public/index.html
    fontFamily: '"Inter", "Roboto", "Helvetica", Arial, sans-serif',
    button: {
      // Кнопки в обычном регистре (по умолчанию MUI делает ВЕСЬ ТЕКСТ КАПСОМ)
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  components: {
    // Переопределения конкретных компонентов по всему приложению
    MuiButton: {
      // Убираем тень у всех кнопок — плоский современный стиль
      defaultProps: {
        disableElevation: true,
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 14,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        // Убираем текстуру фона MUI по умолчанию
        root: {
          backgroundImage: 'none',
        },
      },
    },
  },
});
