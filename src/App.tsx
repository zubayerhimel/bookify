import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Header } from '@/components/layout/Header';
import { Toaster } from '@/components/ui/sonner';
import DashboardPage from './pages/DashboardPage';
import Index from './pages/Index';
import LibraryPage from './pages/LibraryPage';
import NotFound from './pages/NotFound';
import ReaderPage from './pages/ReaderPage';

const AppLayout = () => (
  <div className="min-h-screen bg-background">
    <Header />
    <main>
      <Outlet />
    </main>
  </div>
);

const App = () => (
  <>
    <Toaster />
    <BrowserRouter>
      <ErrorBoundary title="Page failed to render">
        <Routes>
          <Route path="/read/:id" element={<ReaderPage />} />
          <Route element={<AppLayout />}>
            <Route path="/" element={<Index />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  </>
);

export default App;
