import { AppRouter } from "./app/router/AppRouter";
import GroupNotificationListener from "./widgets/group-notification/GroupNotificationListener";

function App() {
  return (
    <>
      <GroupNotificationListener />
      <AppRouter />
    </>
  );
}

export default App;
