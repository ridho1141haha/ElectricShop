document.addEventListener('DOMContentLoaded', () => {
    // Assuming initTheme and showToast are available from main.js
    if (typeof initTheme === 'function') initTheme();

    let adminProducts = []; // Global state for products in the admin panel
    let adminOrders = []; // Global state for orders

    const sidebarLinks = document.querySelectorAll('.sidebar-nav a');
    const adminSections = document.querySelectorAll('.admin-section');
    const productFormSection = document.getElementById('product-form-section');

    // --- DATA FETCHING FUNCTIONS ---
    const fetchAdminProducts = async () => {
        try {
            const response = await fetch('/api/products');
            adminProducts = await response.json();
            renderProductsTable(adminProducts);
        } catch (error) {
            console.error('Error fetching admin products:', error);
            showToast('Gagal memuat produk admin.');
        }
    };

    const fetchAdminOrders = async () => {
        try {
            const response = await fetch('/api/orders');
            if (!response.ok) {
                throw new Error(`Server responded with status: ${response.status}`);
            }
            adminOrders = await response.json();
            if (document.getElementById('dashboard').classList.contains('active')) {
                renderRecentOrdersTable(adminOrders.slice(0, 3));
            }
            renderOrdersTable(adminOrders);
        } catch (error) {
            console.error('Full error object:', error);
            showToast('Gagal memuat pesanan. Cek konsol browser untuk detail.');
        }
    };

    const fetchAdminKpis = async () => {
        try {
            // This still uses a JSON file, will be updated later
            const response = await fetch('data/kpis.json');
            const kpis = await response.json();
            renderKpiCards(kpis);
        } catch (error) {
            console.error('Error fetching KPIs:', error);
            showToast('Gagal memuat KPI.');
        }
    };

    // --- RENDERING FUNCTIONS ---
    const renderProductsTable = (productsToRender) => {
        const container = document.getElementById('product-list-container');
        if (!container) return;
        container.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nama Produk</th>
                        <th>Harga</th>
                        <th>Kategori</th>
                        <th>Status</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    ${productsToRender.map(p => `
                        <tr>
                            <td>${p.id}</td>
                            <td>${p.name}</td>
                            <td>Rp ${p.price.toLocaleString('id-ID')}</td>
                            <td>${p.category}</td>
                            <td><span class="badge badge-${p.status === 'published' ? 'paid' : 'pending'}">${p.status}</span></td>
                            <td class="table-actions">
                                <button class="btn-edit-product" data-product-id="${p.id}">Edit</button>
                                <button class="btn-delete-product" data-product-id="${p.id}">Hapus</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    };
    
    const renderRecentOrdersTable = (orders) => {
        const tbody = document.querySelector('#dashboard .admin-table tbody');
        if (!tbody) return;
        tbody.innerHTML = orders.map(o => `
            <tr>
                <td>#${o.id}</td>
                <td>${o.customer_name}</td>
                <td>Rp ${o.total.toLocaleString('id-ID')}</td>
                <td><span class="badge badge-${o.status.toLowerCase()}">${o.status}</span></td>
                <td>${new Date(o.order_date).toLocaleDateString('id-ID')}</td>
            </tr>
        `).join('');
    };

    const renderOrdersTable = (orders) => {
        const container = document.getElementById('orders');
        if(!container) return;
        container.innerHTML = '<h2>Orders</h2>'; // Reset section
        const table = document.createElement('table');
        table.className = 'admin-table';
        table.innerHTML = `
            <thead>
                <tr><th>Order ID</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
                ${orders.map(o => `
                    <tr>
                        <td>#${o.id}</td>
                        <td>${o.customer_name}</td>
                        <td>Rp ${o.total.toLocaleString('id-ID')}</td>
                        <td><span class="badge badge-${o.status.toLowerCase()}">${o.status}</span></td>
                        <td>${new Date(o.order_date).toLocaleDateString('id-ID')}</td>
                    </tr>
                `).join('')}
            </tbody>
        `;
        container.appendChild(table);
    };

    const renderKpiCards = (kpis) => {
        document.querySelector('#dashboard .kpi-cards-grid').innerHTML = `
            <div class="kpi-card"><h3>Revenue</h3><p class="kpi-value">${kpis.revenue}</p></div>
            <div class="kpi-card"><h3>Orders Today</h3><p class="kpi-value">${kpis.ordersToday}</p></div>
            <div class="kpi-card"><h3>Avg Order Value</h3><p class="kpi-value">${kpis.avgOrderValue}</p></div>
            <div class="kpi-card"><h3>Refund Rate</h3><p class="kpi-value">${kpis.refundRate}</p></div>
        `;
    };

    // --- SIDEBAR NAVIGATION ---
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSectionId = link.getAttribute('data-section');

            sidebarLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            adminSections.forEach(s => s.classList.remove('active'));
            const targetSection = document.getElementById(targetSectionId);
            if (targetSection) targetSection.classList.add('active');

            switch (targetSectionId) {
                case 'dashboard': fetchAdminKpis(); fetchAdminOrders(); break;
                case 'orders': fetchAdminOrders(); break;
                case 'products': fetchAdminProducts(); break;
            }
        });
    });

    // --- PRODUCT FORM LOGIC ---
    const productForm = document.getElementById('product-form');
    const showProductForm = (product = null) => {
        document.getElementById('products').classList.remove('active');
        productFormSection.classList.add('active');
        productForm.reset();
        document.getElementById('product-id').value = '';

        if (product) {
            document.getElementById('form-title').textContent = 'Edit Product';
            document.getElementById('product-id').value = product.id;
            document.getElementById('product-name').value = product.name;
            document.getElementById('product-sku').value = product.sku;
            document.getElementById('product-price').value = product.price;
            document.getElementById('product-category').value = product.category;
            document.getElementById('product-brand').value = product.brand;
            document.getElementById('product-image').value = product.image_url;
            document.getElementById('product-description').value = product.description;
            document.getElementById('product-status').value = product.status;
        } else {
            document.getElementById('form-title').textContent = 'Add New Product';
        }
    };

    const hideProductForm = () => {
        productFormSection.classList.remove('active');
        document.getElementById('products').classList.add('active');
        fetchAdminProducts(); // Refresh product list
    };

    document.getElementById('add-new-product-btn')?.addEventListener('click', () => showProductForm());
    document.getElementById('cancel-product-form-btn')?.addEventListener('click', hideProductForm);

    productForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('product-id').value;
        const url = id ? `/api/products/${id}` : '/api/products';
        const method = id ? 'PUT' : 'POST';

        const productData = {
            name: document.getElementById('product-name').value,
            sku: document.getElementById('product-sku').value,
            price: parseFloat(document.getElementById('product-price').value),
            category: document.getElementById('product-category').value,
            brand: document.getElementById('product-brand').value,
            image_url: document.getElementById('product-image').value,
            description: document.getElementById('product-description').value,
            status: document.getElementById('product-status').value
        };

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productData)
            });

            if (!response.ok) throw new Error(await response.text());

            showToast(id ? 'Produk berhasil diperbarui' : 'Produk berhasil ditambahkan');
            hideProductForm();
        } catch (error) {
            console.error('Error saving product:', error);
            showToast('Gagal menyimpan produk.');
        }
    });

    // --- ACTION BUTTONS (EDIT/DELETE) ---
    document.body.addEventListener('click', async (e) => {
        if (e.target.classList.contains('btn-edit-product')) {
            const id = parseInt(e.target.dataset.productId);
            const product = adminProducts.find(p => p.id === id);
            if (product) showProductForm(product);
        }

        if (e.target.classList.contains('btn-delete-product')) {
            const id = parseInt(e.target.dataset.productId);
            if (confirm(`Yakin ingin menghapus produk ID: ${id}?`)) {
                try {
                    const response = await fetch(`/api/products/${id}`, { method: 'DELETE' });
                    if (!response.ok) throw new Error('Gagal menghapus produk');
                    
                    showToast('Produk berhasil dihapus.');
                    fetchAdminProducts(); // Refresh list
                } catch (error) {
                    console.error('Error deleting product:', error);
                    showToast(error.message);
                }
            }
        }
    });
    
    // --- INITIAL LOAD ---
    const initialLink = document.querySelector('.sidebar-nav a[data-section="dashboard"]');
    if(initialLink) initialLink.click();
});
