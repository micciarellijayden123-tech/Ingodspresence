    const p = state.products.find(x => x.id === id);
    if (!p) return;
    document.getElementById('product-modal-title').textContent = 'Edit Product';
    document.getElementById('prod-id').value = p.id;
    document.getElementById('prod-slug').value = p.id;
    document.getElementById('prod-name').value = p.name || '';
    document.getElementById('prod-price').value = p.price || 0;
    document.getElementById('prod-image').value = p.image || '';
    document.getElementById('prod-desc').value = p.description || '';
    document.getElementById('product-modal').style.display = 'flex';
  } else if (action === 'delete') {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await apiJson(`/api/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
      await loadAdminData();
    } catch (err) {
      alert(err.message || 'Failed to delete product');
    }
  }
});

document.getElementById('add-product-btn').addEventListener('click', () => {
  document.getElementById('product-modal-title').textContent = 'Add Product';
  document.getElementById('product-form').reset();
  document.getElementById('prod-id').value = '';
  document.getElementById('product-modal').style.display = 'flex';
});

document.getElementById('product-cancel-btn').addEventListener('click', () => {
  document.getElementById('product-modal').style.display = 'none';
});

document.getElementById('product-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('prod-id').value.trim() || document.getElementById('prod-slug').value.trim();
  const product = {
    id,
    name: document.getElementById('prod-name').value.trim(),
    price: parseFloat(document.getElementById('prod-price').value) || 0,
    image: document.getElementById('prod-image').value.trim(),
    description: document.getElementById('prod-desc').value.trim()
  };
  const isUpdate = state.products.some(x => x.id === id);
  try {
    const path = isUpdate ? `/api/admin/products/${product.id}` : '/api/admin/products';
    await apiJson(path, {
      method: isUpdate ? 'PUT' : 'POST',
      body: JSON.stringify(product)
    });
    document.getElementById('product-modal').style.display = 'none';
    await loadAdminData();
  } catch (err) {
    alert(err.message || 'Failed to save product');
  }
});

async function loadAdminData() {
  try {
    const [products, orders, signups] = await Promise.all([
      apiJson('/api/admin/products'),
      apiJson('/api/admin/orders'),
      apiJson('/api/admin/signups')
    ]);
    state.products = products;
    state.orders = orders;
    state.signups = signups;

    const prodList = document.getElementById('admin-products-list');
    prodList.innerHTML = products.map(p => `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:0.75rem 0; border-bottom:1px solid var(--border);">
        <div>
          <strong>${p.name}</strong>
          <div style="color:var(--muted)">R${(p.price || 0).toFixed(2)}</div>
        </div>
        <div style="display:flex; gap:0.5rem;">
          <button class="btn btn-secondary" data-id="${p.id}" data-action="edit">Edit</button>
          <button class="btn" data-id="${p.id}" data-action="delete">Delete</button>
        </div>
      </div>
    `).join('') || '<p style="color:var(--muted)">No products found.</p>';

    const ordersList = document.getElementById('admin-orders-list');
    ordersList.innerHTML = orders.map(order => {
      const items = (order.items || []).map(item => `<li>${item.name}${item.size ? ` (${item.size})` : ''} × ${item.qty}</li>`).join('');
      return `
        <div style="padding:1rem 0; border-bottom:1px solid var(--border);">
          <div style="display:flex; justify-content:space-between;">
            <div>
              <strong>Order #${order.id}</strong>
              <div style="color:var(--muted)">Status: ${order.status}</div>
            </div>
            <div style="text-align:right;">
              <div><strong>Total:</strong> R${(order.total || 0).toFixed(2)}</div>
              <div>${order.payer_email || 'No email'}</div>
              <div>${new Date(order.created_at).toLocaleString()}</div>
            </div>
          </div>
          ${items ? `<ul style="margin:0.5rem 0 0 1rem; padding:0; list-style:disc;">${items}</ul>` : ''}
        </div>
      `;
    }).join('') || '<p style="color:var(--muted)">No orders found.</p>';

    const signupsList = document.getElementById('admin-signups-list');
    signupsList.innerHTML = `
      <table style="width:100%; border-collapse:collapse;">
        <thead>
          <tr>
            <th style="text-align:left; padding:0.5rem; border-bottom:2px solid var(--border);">Email</th>
            <th style="text-align:left; padding:0.5rem; border-bottom:2px solid var(--border);">Date</th>
          </tr>
        </thead>
        <tbody>
          ${signups.map(signup => `
            <tr>
              <td style="padding:0.5rem; border-bottom:1px solid var(--border);">${signup.email}</td>
              <td style="padding:0.5rem; border-bottom:1px solid var(--border);">${new Date(signup.created_at).toLocaleString()}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    ` || '<p style="color:var(--muted)">No signups found.</p>';

  } catch (err) {
    alert(err.message || 'Failed to load admin data');
  }
}

loadAdminData();
