import { AppRouter } from "./app/router/AppRouter";
import PushNotificationBootstrap from "./widgets/push-notification/PushNotificationBootstrap";

function App() {
  return (
    <>
      <PushNotificationBootstrap />
      <AppRouter />
    </>
  );
}

export default App;
