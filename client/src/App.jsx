import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ExplorePage from './pages/ExplorePage.jsx';
import StudioPage from './pages/StudioPage.jsx';
import PulsePage from './pages/PulsePage.jsx';
import SavedPage from './pages/SavedPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import SparkDetailPage from './pages/SparkDetailPage.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<ExplorePage />} />
              <Route path="studio" element={<StudioPage />} />
              <Route path="pulse" element={<PulsePage />} />
              <Route path="saved" element={<SavedPage />} />
              <Route path="u/:handle" element={<ProfilePage />} />
              <Route path="spark/:id" element={<SparkDetailPage />} />
              <Route path="*" element={<ExplorePage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
