import OrderItem from './OrderItem';

function OrderList({ orders, onDelete }) {
  if (orders.length === 0) {
    return (
      <div className="rounded border border-gray-200 bg-white p-6 text-center text-gray-500">
        Belum ada data order yang aktif.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded border border-gray-200 bg-white shadow-sm">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-100 text-xs uppercase text-gray-600">
          <tr>
            <th className="px-4 py-3">Order Code</th>
            <th className="px-4 py-3">Item Name</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Total Price</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <OrderItem key={order.id} order={order} onDelete={onDelete} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default OrderList;
