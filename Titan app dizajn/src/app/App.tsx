import { RouterProvider } from 'react-router';
import { router } from './routes';
import { NotificationProvider } from './hooks/useNotifications';
import { NotificationContainer } from './components/AppleNotification';
import { useNotifications } from './hooks/useNotifications';

function AppContent() {
  const { notifications, dismissNotification } = useNotifications();

  return (
    <>
      <RouterProvider router={router} />
      <NotificationContainer 
        notifications={notifications} 
        onDismiss={dismissNotification}
      />
    </>
  );
}

export default function App() {
  return (
    <NotificationProvider>
      <AppContent />
    </NotificationProvider>
  );
}