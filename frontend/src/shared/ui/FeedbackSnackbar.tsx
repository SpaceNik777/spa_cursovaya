import { Alert, Snackbar } from '@mui/material';

export interface Feedback {
  message: string;
  severity: 'success' | 'error' | 'info' | 'warning';
}

interface FeedbackSnackbarProps {
  feedback: Feedback | null;
  onClose: () => void;
}

export const FeedbackSnackbar = ({
  feedback,
  onClose,
}: FeedbackSnackbarProps) => (
  <Snackbar
    open={feedback !== null}
    autoHideDuration={4000}
    onClose={onClose}
    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
  >
    {feedback ? (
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
