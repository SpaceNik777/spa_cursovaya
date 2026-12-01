// Всплывающее уведомление внизу экрана (MUI Snackbar + Alert).
// Страницы создают состояние { message, severity } и передают сюда;
// autoHideDuration — через сколько миллисекунд уведомление само исчезнет.

import { Alert, Snackbar } from '@mui/material';

// Тип уведомления: текст + вид (успех/ошибка/инфо/предупреждение)
export interface Feedback {
  message: string;
  severity: 'success' | 'error' | 'info' | 'warning';
}

interface FeedbackSnackbarProps {
  feedback: Feedback | null; // null = уведомление скрыто
  onClose: () => void; // колбэк, который обнулит состояние на странице
}

export const FeedbackSnackbar = ({
  feedback,
  onClose,
}: FeedbackSnackbarProps) => (
  <Snackbar
    open={feedback !== null} // open=true, пока на странице feedback не null
    autoHideDuration={4000}
    onClose={onClose}
    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
  >
    {feedback ? (
      // variant="filled" — цветная плашка (зелёная/красная по severity)
      <Alert
        severity={feedback.severity}
        variant="filled"
        onClose={onClose}
        sx={{ width: '100%' }}
      >
        {feedback.message}
      </Alert>
    ) : (
      <div />
    )}
  </Snackbar>
);
