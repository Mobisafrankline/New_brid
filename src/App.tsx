import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { FeedsPage } from './pages/FeedsPage';
import { AgrovetPage } from './pages/AgrovetPage';
import { FeedingGuidesPage } from './pages/FeedingGuidesPage';
import { BookingPage } from './pages/BookingPage';
import { WholesalePage } from './pages/WholesalePage';
import { AboutPage } from './pages/AboutPage';

export function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/feeds" element={<FeedsPage />} />
            <Route path="/agrovet" element={<AgrovetPage />} />
            <Route path="/feeding-guides" element={<FeedingGuidesPage />} />
            <Route path="/book" element={<BookingPage />} />
            <Route path="/wholesale" element={<WholesalePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </StoreProvider>
    </BrowserRouter>
  );
}

export default App;
