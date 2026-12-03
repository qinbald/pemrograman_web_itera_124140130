import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { orderApi } from '../api/orderApi';
import { userApi } from '../api/userApi';

const STATUS_OPTIONS = ['pending', 'paid', 'shipped', 'completed', 'cancelled'];

function OrderFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [orderCode, setOrderCode] = useState('');
  const [itemName, setItemName] = useState('');
  const [totalPrice, setTotalPrice] = useState('');
  const [status, setStatus] = useState('pending');
  const [userId, setUserId] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const initForm = async () => {
      try {
        setLoading(true);
        setError('');

        if (isEditMode) {
          const orderData = await orderApi.getById(id);
          setItemName(orderData.item_name || '');
          setTotalPrice(String(orderData.total_price ?? ''));
          setStatus(orderData.status || 'pending');
          setIsActive(Boolean(orderData.is_active));
        } else {
          const userList = await userApi.getAll();
          setUsers(userList);
          if (userList.length > 0) {
            setUserId(String(userList[0].id));
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    initForm();
  }, [id, isEditMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const parsedPrice = parseFloat(totalPrice);
    if (itemName.trim().length < 2) {
      setError('Nama item wajib diisi minimal 2 karakter.');
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError('Total harga harus berupa angka lebih dari 0.');
      return;
    }

    try {
      setSubmitting(true);
      if (isEditMode) {
        const updatePayload = {
          item_name: itemName.trim(),
          total_price: parsedPrice,
          status,
          is_active: isActive,
        };
        await orderApi.update(id, updatePayload);
      } else {
        if (orderCode.trim().length < 4) {
          setError('Kode order wajib diisi minimal 4 karakter.');
          setSubmitting(false);
          return;
        }
        if (!userId) {
          setError('Pilih user pemesan terlebih dahulu.');
          setSubmitting(false);
          return;
        }
        const createPayload = {
          order_code: orderCode.trim(),
          item_name: itemName.trim(),
          total_price: parsedPrice,
          status,
          user_id: Number(userId),
          is_active: isActive,
        };
        await orderApi.create(createPayload);
      }
      navigate('/orders');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="text-gray-500">Memuat form order...</p>;
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">
          {isEditMode ? 'Edit Order' : 'Tambah Order Baru'}
        </h1>
        <Link to="/orders" className="text-sm text-blue-600 hover:underline">
          Kembali
        </Link>
      </div>

      {error && (
        <div className="mb-4 rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded border border-gray-200 bg-white p-6 shadow-sm"
      >
        {!isEditMode && (
          <>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Order Code
              </label>
              <input
                type="text"
                value={orderCode}
                onChange={(e) => setOrderCode(e.target.value)}
                placeholder="Contoh: ORD-ROM-004"
                required
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Pemesan (User)
              </label>
              <select
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                required
                className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                {users.length === 0 ? (
                  <option value="">Belum ada user aktif</option>
                ) : (
                  users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email})
                    </option>
                  ))
                )}
              </select>
            </div>
          </>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Item Name
          </label>
          <input
            type="text"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="Contoh: Mahkota Daun Laurel"
            required
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Total Price
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={totalPrice}
            onChange={(e) => setTotalPrice(e.target.value)}
            placeholder="150000"
            required
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm capitalize focus:border-blue-500 focus:outline-none"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <input
            id="order-active"
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300"
          />
          <label htmlFor="order-active" className="text-sm text-gray-700">
            Active
          </label>
        </div>

        <div className="flex space-x-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? 'Menyimpan...' : 'Simpan'}
          </button>
          <Link
            to="/orders"
            className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Batal
          </Link>
        </div>
      </form>
    </div>
  );
}

export default OrderFormPage;
