const API_BASE_URL = 'http://localhost:6543/api/v1';

async function parseErrorMessage(response, fallback) {
  try {
    const errorData = await response.json();
    if (errorData && errorData.errors) {
      if (typeof errorData.errors === 'string') {
        return errorData.errors;
      }
      const messages = [];
      for (const [field, msgs] of Object.entries(errorData.errors)) {
        if (Array.isArray(msgs)) {
          messages.push(`${field}: ${msgs.join(', ')}`);
        } else {
          messages.push(`${field}: ${msgs}`);
        }
      }
      if (messages.length > 0) {
        return messages.join(' | ');
      }
    }
    if (errorData && errorData.message) {
      return errorData.message;
    }
  } catch {
    // Abaikan jika body bukan JSON
  }
  return fallback;
}

export const userApi = {
  async getAll() {
    const response = await fetch(`${API_BASE_URL}/users`);
    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, 'Gagal memuat daftar user'));
    }
    return response.json();
  },

  async getById(id) {
    const response = await fetch(`${API_BASE_URL}/users/${id}`);
    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, 'Gagal memuat detail user'));
    }
    return response.json();
  },

  async getOrders(id) {
    const response = await fetch(`${API_BASE_URL}/users/${id}/orders`);
    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, 'Gagal memuat daftar order user'));
    }
    return response.json();
  },

  async create(user) {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, 'Gagal membuat user baru'));
    }
    return response.json();
  },

  async update(id, userUpdate) {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userUpdate),
    });
    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, 'Gagal memperbarui user'));
    }
    return response.json();
  },

  async delete(id) {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, 'Gagal menghapus user'));
    }
    return true;
  },
};
