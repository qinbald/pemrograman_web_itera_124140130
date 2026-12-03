import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { userApi } from '../api/userApi';

function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDetail = async () => {
      try {
        setLoading(true);
        setError('');
        const [userData, userOrders] = await Promise.all([
          userApi.getById(id),
          userApi.getOrders(id),
        ]);
        setUser(userData);
        setOrders(userOrders);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDetail();
  }, [id]);

  const handleDelete = async () => {
    if (!user) return;
    const yakin = window.confirm(`Yakin ingin menghapus user "${user.name}"?`);
    if (!yakin) return;

    try {
      await userApi.delete(user.id);
      navigate('/users');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <p className="text-gray-500">Memuat detail user...</p>;
  }

  if (error) {
    return (
      <div>
        <div className="mb-4 rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
        <Link to="/users" className="text-sm text-blue-600 hover:underline">
          &larr; Back to Users
        </Link>
      </div>
    );
  }

  if (!user) {
    return <p className="text-gray-500">Data user tidak ditemukan.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Detail User</h1>
        <Link
          to="/users"
          className="rounded border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
        >
          Back to List
        </Link>
      </div>

      <div className="rounded border border-gray-200 bg-white p-6 shadow-sm">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase text-gray-500">Name</dt>
            <dd className="mt-1 font-medium text-gray-900">{user.name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-gray-500">Email</dt>
            <dd className="mt-1 text-gray-800">{user.email}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-gray-500">Birth Date</dt>
            <dd className="mt-1 text-gray-800">{user.birth_date}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-gray-500">Status</dt>
            <dd className="mt-1">
              {user.is_active ? (
                <span className="inline-block rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                  Active
                </span>
              ) : (
                <span className="inline-block rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                  Inactive
                </span>
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex space-x-3">
          <Link
            to={`/users/${user.id}/edit`}
            className="rounded bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600"
          >
            Edit
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="rounded border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">
            Daftar Order Milik {user.name}
          </h2>
          <Link
            to="/orders/new"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            + Buat Order Baru
          </Link>
        </div>

        {orders.length === 0 ? (
          <p className="text-sm text-gray-500">User ini belum memiliki order aktif.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {orders.map((order) => (
              <li
                key={order.id}
                className="flex items-center justify-between py-3 text-sm"
              >
                <div>
                  <Link
                    to={`/orders/${order.id}`}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    {order.order_code}
                  </Link>
                  <span className="ml-2 text-gray-700">- {order.item_name}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-gray-800">
                    Rp {Number(order.total_price).toLocaleString('id-ID')}
                  </span>
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs capitalize text-gray-700">
                    {order.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default UserDetailPage;
