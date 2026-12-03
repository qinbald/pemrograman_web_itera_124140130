import { Link } from 'react-router-dom';

function UserItem({ user, onDelete }) {
  const handleDeleteClick = () => {
    const yakin = window.confirm(`Yakin ingin menghapus user "${user.name}"?`);
    if (yakin) {
      onDelete(user.id);
    }
  };

  return (
    <tr className="border-b border-gray-200 hover:bg-gray-50">
      <td className="px-4 py-3 font-medium">
        <Link
          to={`/users/${user.id}`}
          className="text-blue-600 hover:underline"
        >
          {user.name}
        </Link>
      </td>
      <td className="px-4 py-3 text-gray-700">{user.email}</td>
      <td className="px-4 py-3 text-gray-700">{user.birth_date}</td>
      <td className="px-4 py-3">
        {user.is_active ? (
          <span className="inline-block rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
            Active
          </span>
        ) : (
          <span className="inline-block rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-medium text-gray-700">
            Inactive
          </span>
        )}
      </td>
      <td className="px-4 py-3 space-x-2">
        <Link
          to={`/users/${user.id}/edit`}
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

export default UserItem;
