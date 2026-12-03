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

export const orderApi = {
  async getAll() {
    const response = await fetch(`${API_BASE_URL}/orders`);
    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, 'Gagal memuat daftar order'));
    }
    return response.json();
  },

  async getById(id) {
    const response = await fetch(`${API_BASE_URL}/orders/${id}`);
    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, 'Gagal memuat detail order'));
    }
    return response.json();
  },

  async create(order) {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, 'Gagal membuat order baru'));
    }
    return response.json();
  },

  async update(id, orderUpdate) {
    const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderUpdate),
    });
    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, 'Gagal memperbarui order'));
    }
    return response.json();
  },

  async delete(id) {
    const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error(await parseErrorMessage(response, 'Gagal menghapus order'));
    }
    return true;
  },
};
