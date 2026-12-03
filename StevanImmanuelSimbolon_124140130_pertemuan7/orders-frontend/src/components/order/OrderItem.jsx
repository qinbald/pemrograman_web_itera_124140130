import { Link } from 'react-router-dom';

function getStatusBadgeClass(status) {
  if (status === 'completed') {
    return 'bg-green-100 text-green-800';
  }
  if (status === 'paid') {
    return 'bg-blue-100 text-blue-800';
  }
  if (status === 'shipped') {
    return 'bg-purple-100 text-purple-800';
  }
  if (status === 'cancelled') {
    return 'bg-red-100 text-red-800';
  }
  return 'bg-yellow-100 text-yellow-800';
}

function OrderItem({ order, onDelete }) {
  const handleDeleteClick = () => {
    const yakin = window.confirm(`Yakin ingin menghapus order "${order.order_code}"?`);
    if (yakin) {
      onDelete(order.id);
    }
  };

  return (
    <tr className="border-b border-gray-200 hover:bg-gray-50">
      <td className="px-4 py-3 font-medium">
        <Link
          to={`/orders/${order.id}`}
          className="text-blue-600 hover:underline"
        >
          {order.order_code}
        </Link>
      </td>
      <td className="px-4 py-3 text-gray-800">{order.item_name}</td>
      <td className="px-4 py-3 text-gray-700">
        {order.user ? (
          <Link
            to={`/users/${order.user.id}`}
            className="text-blue-600 hover:underline"
          >
            {order.user.name}
          </Link>
        ) : (
          '-'
        )}
      </td>
      <td className="px-4 py-3 text-gray-800">
        Rp {Number(order.total_price).toLocaleString('id-ID')}
      </td>
      <td className="px-4 py-3">
        <span
          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${getStatusBadgeClass(
            order.status
          )}`}
        >
          {order.status}
        </span>
      </td>
      <td className="px-4 py-3 space-x-2">
        <Link
          to={`/orders/${order.id}/edit`}
          className="inline-block rounded bg-amber-500 px-3 py-1 text-xs font-medium text-white hover:bg-amber-600"
        >
          Edit
        </Link>
        <button
          type="button"
          onClick={handleDeleteClick}
          className="rounded bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700"
        >
          Delete
        </button>
      </td>
    </tr>
  );
}

export default OrderItem;
