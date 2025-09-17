import './App.css';
import 'react-toastify/dist/ReactToastify.css';
import { router } from 'routes/AppRoutes';
import { RouterProvider } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { WebSocketProvider } from 'WebSocketContext';
import { ProcessedIdsProvider } from 'ProcessedIdsContext';


function App() {
  return (
    <>
      <ToastContainer />
      <WebSocketProvider>
        <ProcessedIdsProvider>
          <RouterProvider router={router} />
        </ProcessedIdsProvider>
      </WebSocketProvider>
    </>
  );
}

export default App;
