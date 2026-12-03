import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { orderApi } from '../api/orderApi';

function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDetail = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await orderApi.getById(id);
        setOrder(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadDetail();
  }, [id]);

  const handleDelete = async () => {
    if (!order) return;
    const yakin = window.confirm(`Yakin ingin menghapus order "${order.order_code}"?`);
    if (!yakin) return;

    try {
      await orderApi.delete(order.id);
      navigate('/orders');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <p className="text-gray-500">Memuat detail order...</p>;
  }

  if (error) {
    return (
      <div>
        <div className="mb-4 rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
        <Link to="/orders" className="text-sm text-blue-600 hover:underline">
          &larr; Back to List
        </Link>
      </div>
    );
  }

  if (!order) {
    return <p className="text-gray-500">Data order tidak ditemukan.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Detail Order</h1>
        <Link
          to="/orders"
          className="rounded border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
        >
          Back to List
        </Link>
      </div>

      <div className="rounded border border-gray-200 bg-white p-6 shadow-sm">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase text-gray-500">Order Code</dt>
            <dd className="mt-1 font-medium text-gray-900">{order.order_code}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-gray-500">Item Name</dt>
            <dd className="mt-1 text-gray-800">{order.item_name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-gray-500">Total Price</dt>
            <dd className="mt-1 text-gray-800">
              Rp {Number(order.total_price).toLocaleString('id-ID')}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-gray-500">Status</dt>
            <dd className="mt-1 capitalize text-gray-800">{order.status}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-gray-500">Pemesan</dt>
            <dd className="mt-1 text-gray-800">
              {order.user ? (
                <div>
                  <Link
                    to={`/users/${order.user.id}`}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    {order.user.name}
                  </Link>
                  <p className="text-xs text-gray-500">{order.user.email}</p>
                </div>
              ) : (
                '-'
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-gray-500">Status Aktif</dt>
            <dd className="mt-1 text-gray-800">
              {order.is_active ? 'Active' : 'Inactive'}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex space-x-3">
          <Link
            to={`/orders/${order.id}/edit`}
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
          <Link
            to="/orders"
            className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Back to List
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderDetailPage;
