import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import { store } from './store';
import type { RootState } from './store';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';

function PrivateRoute({ children, allowedRoles }: { children: any, allowedRoles?: string[] }) {
  const { user } = useSelector((state: RootState) => state.auth);
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
     // If admin tries to access user page, send to admin. If user tries admin, send to user.
     return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/user'} />;
  }
  return children;
}

function App() {
  return (
    <Provider store={store}>
      <Router>
        <div className="min-h-screen bg-gray-100 font-sans text-gray-900">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/admin" element={
              <PrivateRoute allowedRoles={['ADMIN']}><AdminDashboard /></PrivateRoute>
            } />
            <Route path="/user" element={
              <PrivateRoute allowedRoles={['STUDENT', 'FACULTY']}><UserDashboard /></PrivateRoute> 
            } /> {/* Treating STUDENT/FACULTY as generic User for now, or multiple roles map to UserDashboard */}
            <Route path="/" element={<Navigate to="/login" />} />
          </Routes>
        </div>
      </Router>
    </Provider>
  );
}

export default App;
