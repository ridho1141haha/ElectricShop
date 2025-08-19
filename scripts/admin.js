document.addEventListener('DOMContentLoaded', () => {
    // Initialize theme for admin panel
    initTheme(); // Assuming initTheme is available from main.js

    // Sidebar Navigation Logic
    const sidebarLinks = document.querySelectorAll('.sidebar-nav a');
    const adminSections = document.querySelectorAll('.admin-section');
    console.log('Sidebar links found:', sidebarLinks);
    console.log('Admin sections found:', adminSections);

    sidebarLinks.forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            console.log('Sidebar link clicked:', link.getAttribute('data-section'));

            try {
                // Remove active class from current active link and section
                const currentActiveLink = document.querySelector('.sidebar-nav a.active');
                if (currentActiveLink) {
                    currentActiveLink.classList.remove('active');
                }
                const currentActiveSection = document.querySelector('.admin-section.active');
                if (currentActiveSection) {
                    currentActiveSection.classList.remove('active');
                }

                // Add active class to clicked link
                link.classList.add('active');

                // Show corresponding section
                const targetSectionId = link.getAttribute('data-section');
                const targetSection = document.getElementById(targetSectionId);
                console.log('Target section ID:', targetSectionId, 'Target section element:', targetSection);

                if (targetSection) {
                    targetSection.classList.add('active');
                } else {
                    console.error('Target section not found for ID:', targetSectionId);
                }

                // If Products section is activated, display products
                if (targetSectionId === 'products') {
                    displayAdminProducts();
                }
            } catch (error) {
                console.error('Error in sidebar navigation click handler:', error);
            }
        });
    });

    // Event listeners for product filters and search
    const productSearchInput = document.getElementById('product-search');
    const productCategoryFilter = document.getElementById('product-category-filter');
    const productStatusFilter = document.getElementById('product-status-filter');

    if (productSearchInput) {
        productSearchInput.addEventListener('input', displayAdminProducts);
    }
    if (productCategoryFilter) {
        productCategoryFilter.addEventListener('change', displayAdminProducts);
    }
    if (productStatusFilter) {
        productStatusFilter.addEventListener('change', displayAdminProducts);
    }

    // Event listener for Add New Product button
    const addNewProductBtn = document.getElementById('add-new-product-btn');
    console.log('addNewProductBtn element:', addNewProductBtn);
    if (addNewProductBtn) {
        addNewProductBtn.addEventListener('click', () => {
            console.log('Add New Product button clicked.');
            showProductForm(); // Show empty form for new product
        });
    }

    // Event listener for Export CSV button
    const exportProductsBtn = document.getElementById('export-products-btn');
    if (exportProductsBtn) {
        exportProductsBtn.addEventListener('click', exportProductsToCsv);
    }

    // Event listener for Import CSV button
    const importProductsBtn = document.getElementById('import-products-btn');
    const importProductsInput = document.getElementById('import-products-input');

    if (importProductsBtn && importProductsInput) {
        importProductsBtn.addEventListener('click', () => {
            importProductsInput.click(); // Trigger click on hidden file input
        });

        importProductsInput.addEventListener('change', importProductsFromCsv);
    }

    // Event listener for Edit/Delete buttons (delegated)
    document.body.addEventListener('click', event => {
        const target = event.target;
        if (target.classList.contains('btn-edit-product')) {
            const productId = parseInt(target.dataset.productId);
            const productToEdit = products.find(p => p.id === productId);
            if (productToEdit) {
                showProductForm(productToEdit);
            }
        }
        if (target.classList.contains('btn-delete-product')) {
            const productId = parseInt(target.dataset.productId);
            if (confirm('Are you sure you want to delete this product?')) {
                deleteProduct(productId);
            }
        }
    });

    // Product Form Elements
    const productFormSection = document.getElementById('product-form-section');
    const productForm = document.getElementById('product-form');
    const formTitle = document.getElementById('form-title');
    const productIdInput = document.getElementById('product-id');
    const productNameInput = document.getElementById('product-name');
    const productSkuInput = document.getElementById('product-sku');
    const productPriceInput = document.getElementById('product-price');
    const productCategoryInput = document.getElementById('product-category');
    const productBrandInput = document.getElementById('product-brand');
    const productImageInput = document.getElementById('product-image');
    const productDescriptionInput = document.getElementById('product-description');
    const productStatusInput = document.getElementById('product-status');
    const cancelProductFormBtn = document.getElementById('cancel-product-form-btn');

    // Show Product Form
    function showProductForm(productData = null) {
        console.log('showProductForm called.');
        console.log('productFormSection element:', productFormSection);
        document.getElementById('products').classList.remove('active');
        productFormSection.classList.add('active');

        if (productData) {
            formTitle.textContent = 'Edit Product';
            productIdInput.value = productData.id;
            productNameInput.value = productData.name;
            productSkuInput.value = productData.sku || '';
            productPriceInput.value = productData.price;
            productCategoryInput.value = productData.category;
            productBrandInput.value = productData.brand || '';
            productImageInput.value = productData.image || '';
            productDescriptionInput.value = productData.description || '';
            productStatusInput.value = productData.status || 'published';
        } else {
            formTitle.textContent = 'Add New Product';
            productForm.reset(); // Clear form fields
            productIdInput.value = '';
            productStatusInput.value = 'published'; // Default status
        }
    }

    // Hide Product Form
    function hideProductForm() {
        productFormSection.classList.remove('active');
        document.getElementById('products').classList.add('active');
        displayAdminProducts(); // Refresh product list
    }

    // Cancel button listener
    if (cancelProductFormBtn) {
        cancelProductFormBtn.addEventListener('click', hideProductForm);
    }

    // Product Form Submission
    if (productForm) {
        productForm.addEventListener('submit', (event) => {
            event.preventDefault();

            // Basic Validation
            if (!productNameInput.value || !productPriceInput.value) {
                showToast('Nama produk dan Harga wajib diisi!');
                return;
            }
            if (parseFloat(productPriceInput.value) < 0) {
                showToast('Harga tidak boleh negatif!');
                return;
            }

            const newProduct = {
                id: productIdInput.value ? parseInt(productIdInput.value) : Date.now(), // Use existing ID or generate new
                name: productNameInput.value,
                sku: productSkuInput.value || 'SKU-' + Date.now(), // Generate basic SKU if empty
                price: parseFloat(productPriceInput.value),
                category: productCategoryInput.value,
                brand: productBrandInput.value,
                image: productImageInput.value,
                description: productDescriptionInput.value,
                status: productStatusInput.value,
                // Add other fields as needed, e.g., specs, rating (dummy for now)
                rating: 4.5 // Dummy rating
            };

            if (productIdInput.value) {
                // Editing existing product
                const index = products.findIndex(p => p.id === newProduct.id);
                if (index !== -1) {
                    products[index] = newProduct;
                    showToast('Produk berhasil diperbarui!');
                } else {
                    showToast('Produk tidak ditemukan untuk diperbarui.');
                }
            } else {
                // Adding new product
                products.push(newProduct);
                showToast('Produk berhasil ditambahkan!');
            }

            localStorage.setItem('products', JSON.stringify(products)); // Save to localStorage
            hideProductForm();
        });
    }

    // Delete Product Function
    function deleteProduct(productId) {
        const initialLength = products.length;
        products = products.filter(p => p.id !== productId);
        if (products.length < initialLength) {
            localStorage.setItem('products', JSON.stringify(products)); // Save to localStorage
            displayAdminProducts();
            showToast('Produk berhasil dihapus!');
        } else {
            showToast('Produk tidak ditemukan untuk dihapus.');
        }
    }

    // Theme Toggle for Admin Panel (re-using logic from main.js)
    const themeToggleButton = document.getElementById('theme-toggle');
    if (themeToggleButton) {
        themeToggleButton.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            setTheme(newTheme); // Assuming setTheme is available from main.js
        });
    }

    // Function to export products to CSV
    function exportProductsToCsv() {
        if (products.length === 0) {
            showToast('Tidak ada produk untuk diekspor.');
            return;
        }

        const headers = Object.keys(products[0]);
        const csv = [headers.join(',')]; // Add headers

        products.forEach(product => {
            const row = headers.map(header => {
                const value = product[header];
                // Handle values that might contain commas or newlines
                return `"${String(value).replace(/"/g, '""')}"`;
            });
            csv.push(row.join(','));
        });

        const csvString = csv.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'products.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showToast('Produk berhasil diekspor ke CSV!');
    }

    // Function to import products from CSV
    function importProductsFromCsv(event) {
        const file = event.target.files[0];
        if (!file) {
            showToast('Tidak ada file yang dipilih.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const csvString = e.target.result;
            try {
                const parsedProducts = parseCsvToProducts(csvString);
                if (parsedProducts.length > 0) {
                    // Replace existing products with imported ones
                    // NOTE: In a real app, you'd merge or handle IDs carefully
                    products.splice(0, products.length, ...parsedProducts);
                    localStorage.setItem('products', JSON.stringify(products)); // Save to localStorage
                    displayAdminProducts();
                    showToast(`Berhasil mengimpor ${parsedProducts.length} produk dari CSV!`);
                } else {
                    showToast('File CSV kosong atau tidak valid.');
                }
            } catch (error) {
                console.error('Error parsing CSV:', error);
                showToast('Gagal mengimpor CSV. Pastikan formatnya benar.');
            }
        };
        reader.readAsText(file);
    }

    // Helper function to parse CSV string to products array
    // This is a very basic parser and might need improvement for complex CSVs
    function parseCsvToProducts(csvString) {
        const lines = csvString.split('\n').filter(line => line.trim() !== '');
        if (lines.length < 2) return []; // Need at least header and one data row

        const headers = lines[0].split(',').map(header => header.trim().replace(/"/g, ''));
        const newProducts = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(value => value.trim().replace(/"/g, ''));
            if (values.length !== headers.length) continue; // Skip malformed rows

            const product = {};
            headers.forEach((header, index) => {
                let value = values[index];
                // Attempt to convert to number if applicable
                if (!isNaN(value) && !isNaN(parseFloat(value))) {
                    value = parseFloat(value);
                }
                // Handle JSON parsing for 'specs' or 'attributes' if needed
                if (header === 'specs' || header === 'attributes') {
                    try {
                        value = JSON.parse(value);
                    } catch (e) {
                        // Keep as string if parsing fails
                    }
                }
                product[header] = value;
            });
            newProducts.push(product);
        }
        return newProducts;
    }

    // Initial display of dashboard or default section
    // If the URL hash contains a section, activate it, otherwise activate dashboard
    const initialSection = window.location.hash ? window.location.hash.substring(1) : 'dashboard';
    const initialLink = document.querySelector(`.sidebar-nav a[data-section="${initialSection}"]`);
    if (initialLink) {
        initialLink.click(); // Simulate click to activate section and run its display function
    } else {
        // Fallback if hash is invalid, activate dashboard
        document.getElementById('dashboard').classList.add('active');
        document.querySelector('.sidebar-nav a[data-section="dashboard"]').classList.add('active');
    }
});