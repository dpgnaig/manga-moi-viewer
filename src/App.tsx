import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import PrivateRoute from './components/PrivateRoute';
import AppLayout from './layouts/AppLayout';
import MangaHome from './pages/MangaHome';
import MangaDetail from './pages/MangaDetail';
import MangaViewer from './pages/MangaViewer';
import 'bootstrap/dist/css/bootstrap.min.css';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        {/* Protected Layout Route */}
        <Route
          element={
            <PrivateRoute>
              <AppLayout />
            </PrivateRoute>
          }
        >
          <Route path="/manga/home" element={<MangaHome />} />
          <Route path="/manga/:id" element={<MangaDetail />} />
          <Route path="/manga/:id/:chapterId" element={<MangaViewer />} />
        </Route>
      </Routes>
      <ToastContainer theme="dark" position="top-right" autoClose={3000} />
    </BrowserRouter>
  );
}
