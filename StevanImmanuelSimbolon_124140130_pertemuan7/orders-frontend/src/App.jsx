import { BrowserRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import UserListPage from './pages/UserListPage';
import UserDetailPage from './pages/UserDetailPage';
import UserFormPage from './pages/UserFormPage';
import OrderListPage from './pages/OrderListPage';
import OrderDetailPage from './pages/OrderDetailPage';
import OrderFormPage from './pages/OrderFormPage';

function App() {
  const navLinkClass = ({ isActive }) =>
    isActive
      ? 'rounded bg-blue-700 px-3 py-1.5 text-sm font-medium text-white'
      : 'rounded px-3 py-1.5 text-sm font-medium text-blue-100 hover:bg-blue-700/60';

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <header className="bg-blue-600 shadow">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <span className="text-lg font-bold text-white">OrdersAPI</span>
            <nav className="flex space-x-2">
              <NavLink to="/users" className={navLinkClass}>
                Users
              </NavLink>
              <NavLink to="/orders" className={navLinkClass}>
                Orders
              </NavLink>
            </nav>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-6">
          <Routes>
            <Route path="/" element={<Navigate to="/orders" replace />} />
            <Route path="/users" element={<UserListPage />} />
            <Route path="/users/new" element={<UserFormPage />} />
            <Route path="/users/:id" element={<UserDetailPage />} />
            <Route path="/users/:id/edit" element={<UserFormPage />} />
            <Route path="/orders" element={<OrderListPage />} />
            <Route path="/orders/new" element={<OrderFormPage />} />
            <Route path="/orders/:id" element={<OrderDetailPage />} />
            <Route path="/orders/:id/edit" element={<OrderFormPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
