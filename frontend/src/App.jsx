
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import CreateEvent from './pages/CreateEvent';
import LandingPages from './pages/LandingPages';
import LandingPageBuilder from './pages/LandingPageBuilder';
import RegistrationFormBuilder from './pages/RegistrationFormBuilder';
import TicketCategories from './pages/TicketCategories';
import PublicEventPage from './pages/PublicEventPage';
import Participants from './pages/Participants';


const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/event/:slug" element={<PublicEventPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/events" element={<Events />} />
            <Route path="/events/new" element={<CreateEvent />} />
            <Route path="/landing-pages" element={<LandingPages />} />
            <Route
                path="/events/:eventId/registration-form"
                element={<RegistrationFormBuilder />}
            />
            <Route
              path="/events/:eventId/landing-page"
              element={<LandingPageBuilder />}
            />
          </Route>
            <Route
              path="/events/:eventId/tickets"
              element={<TicketCategories />}
            />
            <Route
                path="/events/:eventId/participants"
                element={<Participants />}
            />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
