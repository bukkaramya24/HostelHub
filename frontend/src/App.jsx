
import Navbar from './components/Navbar.jsx';

import { AuthProvider } from './context/AuthContext.jsx';
import { HostelProvider } from './context/HostelContext.jsx';

import AppRoutes from './routes/AppRoutes.jsx';

import './styles.css';
import './auth.css';

export default function App() {
  return (
    <AuthProvider>
      <HostelProvider>
        <Navbar />

        <main>
          <AppRoutes />
        </main>

        <footer>
          HostelHub · Find a place that feels like yours.
        </footer>
      </HostelProvider>
    </AuthProvider>
  );
}
