import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { muiTheme } from './styles/theme';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Projects from './pages/Projects';
import Package from './pages/Package';
import Settings from './pages/Settings';
import PublicQuote from './pages/PublicQuote';
import { QuotesList, QuoteView } from './pages/Quotes';
import Quote from './pages/Quote';

export default function App() {
  return (
    <ThemeProvider theme={muiTheme}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/q/:id" element={<PublicQuote />} />
            <Route path="/login" element={<Login />} />

            {/* Redirect root to projects if logged in, otherwise to login */}
            <Route path="/" element={<Navigate to="/projects" replace />} />

            {/* Protected routes */}
            <Route path="/projects" element={
              <ProtectedRoute>
                <Projects />
              </ProtectedRoute>
            } />
            <Route path="/projects/new" element={
              <ProtectedRoute>
                <Package />
              </ProtectedRoute>
            } />
            <Route path="/projects/:id/edit" element={
              <ProtectedRoute>
                <Package />
              </ProtectedRoute>
            } />
            <Route path="/projects/:id/quote" element={
              <ProtectedRoute>
                <Quote />
              </ProtectedRoute>
            } />
            <Route path="/quotes" element={<ProtectedRoute><QuotesList /></ProtectedRoute>} />
            <Route path="/quotes/:qid" element={<ProtectedRoute><QuoteView /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
