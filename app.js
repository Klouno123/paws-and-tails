// Configuration
// Backend API base URL:
// - Local development: http://localhost:3000/api
// - Production (Render): https://YOUR_RENDER_BACKEND_URL_HERE/api
const API_BASE_URL = window.location.hostname === 'localhost'
    ? 'http://localhost:3000/api'
    : 'https://YOUR_RENDER_BACKEND_URL_HERE/api';

// Helpful links (update these after deployment)
const GITHUB_REPO_URL = 'https://github.com/Klouno123/paws-and-tails.git';
const RENDER_SERVICE_URL = 'https://YOUR_RENDER_BACKEND_URL_HERE';
const NETLIFY_SITE_URL = 'https://YOUR_NETLIFY_FRONTEND_URL_HERE';

// Sample product data (will be replaced with API calls)
let products = [
    {
        id: 1,
        name: "Premium Dog Food",
        price: 49.99,
        image: "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=400&h=300&fit=crop",
        description: "Nutritious and delicious! Your pup will love every bite. 🦴",
        category: "Food",
        stock: 15
    },
    {
        id: 2,
        name: "Cozy Pet Bed",
        price: 79.99,
        image: "https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=400&h=300&fit=crop",
        description: "The comfiest spot for afternoon naps. 😴",
        category: "Beds",
        stock: 8
    },
    {
        id: 3,
        name: "Interactive Toy Bundle",
        price: 34.99,
        image: "https://images.unsplash.com/photo-1591768575886-b8fcac3b51af?w=400&h=300&fit=crop",
        description: "Hours of fun and entertainment! 🎾",
        category: "Toys",
        stock: 0
    },
    {
        id: 4,
        name: "Designer Pet Collar",
        price: 24.99,
        image: "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400&h=300&fit=crop",
        description: "Stylish and comfortable for daily walks. 🎀",
        category: "Accessories",
        stock: 25
    },
    {
        id: 5,
        name: "Cat Scratching Post",
        price: 59.99,
        image: "https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=400&h=300&fit=crop",
        description: "Save your furniture! Cats love this. 🐱",
        category: "Furniture",
        stock: 12
    },
    {
        id: 6,
        name: "Pet Grooming Kit",
        price: 44.99,
        image: "https://images.unsplash.com/photo-1581888227599-779811939961?w=400&h=300&fit=crop",
        description: "Keep your pet looking fabulous! ✨",
        category: "Grooming",
        stock: 18
    }
];

// Cart functionality
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let isAdmin = false;
let selectedShippingMethod = 'standard';
let selectedPaymentMethod = 'card';

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    renderProducts();
    updateCartUI();
    updateAccountUI();
    updateAdminDashboard();
    loadProductsFromAPI();
    
    // Card number formatting
    document.getElementById('card-number').addEventListener('input', function(e) {
        let value = e.target.value.replace(/\s/g, '');
        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
        e.target.value = formattedValue;
    });
    
    // Expiry date formatting
    document.getElementById('card-expiry').addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2, 4);
        }
        e.target.value = value;
    });
    
    // CVV formatting
    document.getElementById('card-cvv').addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/\D/g, '');
    });
});

// API Functions
async function loadProductsFromAPI() {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        if (response.ok) {
            products = await response.json();
            renderProducts();
            updateAdminDashboard();
        } else {
            // Fallback to localStorage
            const storedProducts = localStorage.getItem('products');
            if (storedProducts) {
                products = JSON.parse(storedProducts);
                renderProducts();
                updateAdminDashboard();
            }
        }
    } catch (error) {
        console.log('Using local data', error);
        const storedProducts = localStorage.getItem('products');
        if (storedProducts) {
            products = JSON.parse(storedProducts);
            renderProducts();
            updateAdminDashboard();
        }
    }
}

async function saveProductToAPI(product) {
    try {
        const method = product.id ? 'PUT' : 'POST';
        const url = product.id ? `${API_BASE_URL}/products/${product.id}` : `${API_BASE_URL}/products`;
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(product)
        });
        
        if (response.ok) {
            const savedProduct = await response.json();
            const index = products.findIndex(p => p.id === savedProduct.id);
            if (index >= 0) {
                products[index] = savedProduct;
            } else {
                products.push(savedProduct);
            }
            localStorage.setItem('products', JSON.stringify(products));
            renderProducts();
            updateAdminDashboard();
            showNotification('Product saved successfully! ✅');
        } else {
            throw new Error('API request failed');
        }
    } catch (error) {
        // Fallback to localStorage
        const storedProducts = JSON.parse(localStorage.getItem('products')) || [];
        if (product.id) {
            const index = storedProducts.findIndex(p => p.id === product.id);
            if (index >= 0) {
                storedProducts[index] = product;
            } else {
                storedProducts.push(product);
            }
        } else {
            product.id = Date.now();
            storedProducts.push(product);
        }
        localStorage.setItem('products', JSON.stringify(storedProducts));
        products = storedProducts;
        renderProducts();
        updateAdminDashboard();
        showNotification('Product saved successfully! ✅');
    }
}

async function deleteProductFromAPI(productId) {
    try {
        const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            products = products.filter(p => p.id !== productId);
            localStorage.setItem('products', JSON.stringify(products));
            renderProducts();
            updateAdminDashboard();
            showNotification('Product deleted successfully! ✅');
        } else {
            throw new Error('API request failed');
        }
    } catch (error) {
        // Fallback to localStorage
        const storedProducts = JSON.parse(localStorage.getItem('products')) || [];
        const filteredProducts = storedProducts.filter(p => p.id !== productId);
        localStorage.setItem('products', JSON.stringify(filteredProducts));
        products = filteredProducts;
        renderProducts();
        updateAdminDashboard();
        showNotification('Product deleted successfully! ✅');
    }
}

function renderProducts() {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = products.map(product => {
        const isOutOfStock = product.stock === 0;
        const stockClass = product.stock <= 5 ? 'text-red-500' : product.stock <= 10 ? 'text-yellow-500' : 'text-green-500';
        
        return `
            <div class="bg-white rounded-2xl shadow-lg overflow-hidden card-hover ${isOutOfStock ? 'opacity-75' : ''}">
                <img src="${product.image}" alt="${product.name}" class="w-full product-image">
                <div class="p-6">
                    <div class="text-sm text-orange-500 font-semibold mb-2">${product.category}</div>
                    <h3 class="text-xl font-bold text-gray-800 mb-2">${product.name}</h3>
                    <p class="text-gray-600 mb-4">${product.description}</p>
                    <div class="mb-4">
                        <span class="text-sm font-semibold ${stockClass}">
                            ${isOutOfStock ? '🚫 Out of Stock' : `📦 ${product.stock} in stock`}
                        </span>
                    </div>
                    <div class="flex justify-between items-center">
                        <span class="text-2xl font-bold text-orange-500">$${product.price.toFixed(2)}</span>
                        <button 
                            onclick="addToCart(${product.id})" 
                            class="bg-gradient-to-r ${isOutOfStock ? 'from-gray-400 to-gray-500 cursor-not-allowed' : 'from-orange-400 to-pink-400 hover:shadow-lg'} text-white px-6 py-2 rounded-full font-semibold transition transform hover:scale-105"
                            ${isOutOfStock ? 'disabled' : ''}>
                            ${isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    if (isAdmin) {
        renderAdminProducts();
    }
}

function renderAdminProducts() {
    const adminGrid = document.getElementById('admin-products-grid');
    adminGrid.innerHTML = products.map(product => {
        const stockClass = product.stock === 0 ? 'text-red-600' : product.stock <= 5 ? 'text-yellow-600' : 'text-green-600';
        return `
            <div class="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
                <img src="${product.image}" alt="${product.name}" class="w-full h-32 object-cover">
                <div class="p-4">
                    <h4 class="font-bold text-gray-800 mb-2">${product.name}</h4>
                    <p class="text-sm text-gray-600 mb-2">${product.category} - $${product.price}</p>
                    <p class="text-sm font-semibold ${stockClass} mb-3">
                        Stock: ${product.stock} units
                    </p>
                    <div class="flex gap-2 mb-3">
                        <button onclick="updateStock(${product.id}, -10)" class="bg-orange-500 text-white px-2 py-1 rounded text-xs hover:bg-orange-600 transition">
                            -10
                        </button>
                        <button onclick="updateStock(${product.id}, -1)" class="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition">
                            -1
                        </button>
                        <button onclick="updateStock(${product.id}, 1)" class="bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600 transition">
                            +1
                        </button>
                        <button onclick="updateStock(${product.id}, 10)" class="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600 transition">
                            +10
                        </button>
                    </div>
                    <div class="flex justify-between">
                        <button onclick="editProduct(${product.id})" class="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition">
                            Edit
                        </button>
                        <button onclick="deleteProduct(${product.id})" class="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition">
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function addToCart(productId) {
    if (!currentUser) {
        showNotification('Please login to add items to cart! 🔐');
        setTimeout(() => {
            toggleAccount();
        }, 500);
        return;
    }

    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    saveCart();
    updateCartUI();
    showNotification(`${product.name} added to cart! 🎉`);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
    updateCheckoutSummary();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartUI();
            updateCheckoutSummary();
        }
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartUI() {
    const cartCount = document.getElementById('cart-count');
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const totalAmount = document.getElementById('total-amount');
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="text-gray-500 text-center py-8">Your cart is empty. Time to spoil your pet! 🐾</p>';
        cartTotal.classList.add('hidden');
    } else {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        cartItems.innerHTML = cart.map(item => `
            <div class="flex items-center gap-4 mb-4 pb-4 border-b border-gray-200">
                <img src="${item.image}" alt="${item.name}" class="w-20 h-20 object-cover rounded-lg">
                <div class="flex-1">
                    <h4 class="font-semibold text-gray-800">${item.name}</h4>
                    <p class="text-orange-500 font-bold">$${item.price.toFixed(2)}</p>
                </div>
                <div class="flex items-center gap-2">
                    <button onclick="updateQuantity(${item.id}, -1)" class="bg-gray-200 hover:bg-gray-300 w-8 h-8 rounded-full font-bold">-</button>
                    <span class="w-8 text-center font-semibold">${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, 1)" class="bg-gray-200 hover:bg-gray-300 w-8 h-8 rounded-full font-bold">+</button>
                </div>
                <button onclick="removeFromCart(${item.id})" class="text-red-500 hover:text-red-700 text-xl">🗑️</button>
            </div>
        `).join('');
        
        totalAmount.textContent = `$${total.toFixed(2)}`;
        cartTotal.classList.remove('hidden');
    }
}

function toggleCart() {
    const modal = document.getElementById('cart-modal');
    modal.classList.toggle('hidden');
}

function proceedToCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty! 🛒');
        return;
    }
    
    toggleCart();
    showCheckout();
}

function showCheckout() {
    document.getElementById('shop-hero').classList.add('hidden');
    document.getElementById('products').classList.add('hidden');
    document.getElementById('admin').classList.add('hidden');
    document.getElementById('about-us').classList.add('hidden');
    document.getElementById('contact-us').classList.add('hidden');
    document.getElementById('checkout-page').classList.remove('hidden');
    
    if (currentUser) {
        document.getElementById('checkout-email').value = currentUser.email;
        const nameParts = currentUser.name.split(' ');
        document.getElementById('checkout-firstname').value = nameParts[0] || '';
        document.getElementById('checkout-lastname').value = nameParts.slice(1).join(' ') || '';
    }
    
    updateCheckoutSummary();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function backToShopping() {
    document.getElementById('checkout-page').classList.add('hidden');
    document.getElementById('shop-hero').classList.remove('hidden');
    document.getElementById('products').classList.remove('hidden');
    document.getElementById('about-us').classList.remove('hidden');
    document.getElementById('contact-us').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateCheckoutSummary() {
    const checkoutItems = document.getElementById('checkout-items');
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    checkoutItems.innerHTML = cart.map(item => `
        <div class="flex items-center gap-3 pb-3 border-b border-gray-200">
            <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover rounded-lg">
            <div class="flex-1">
                <h4 class="font-semibold text-sm text-gray-800">${item.name}</h4>
                <p class="text-xs text-gray-600">Qty: ${item.quantity}</p>
            </div>
            <span class="font-bold text-orange-500">$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');
    
    const shippingCost = selectedShippingMethod === 'standard' ? 0 : 
                       selectedShippingMethod === 'express' ? 12.99 : 24.99;
    const tax = subtotal * 0.08;
    const total = subtotal + shippingCost + tax;
    
    document.getElementById('checkout-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('checkout-shipping').textContent = shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`;
    document.getElementById('checkout-tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('checkout-total').textContent = `$${total.toFixed(2)}`;
}

function selectShipping(method) {
    selectedShippingMethod = method;
    document.querySelectorAll('input[name="shipping"]').forEach(radio => {
        radio.checked = radio.value === method;
        if (radio.checked) {
            radio.closest('.payment-method').classList.add('selected');
        } else {
            radio.closest('.payment-method').classList.remove('selected');
        }
    });
    updateCheckoutSummary();
}

function selectPayment(method) {
    selectedPaymentMethod = method;
    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.checked = radio.value === method;
        if (radio.checked) {
            radio.closest('.payment-method').classList.add('selected');
        } else {
            radio.closest('.payment-method').classList.remove('selected');
        }
    });
    
    document.getElementById('card-details').classList.toggle('hidden', method !== 'card');
    document.getElementById('paypal-message').classList.toggle('hidden', method !== 'paypal');
    document.getElementById('apple-message').classList.toggle('hidden', method !== 'apple');
    document.getElementById('google-message').classList.toggle('hidden', method !== 'google');
}

document.getElementById('checkout-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (selectedPaymentMethod === 'card') {
        const cardNumber = document.getElementById('card-number').value.replace(/\s/g, '');
        const cardName = document.getElementById('card-name').value;
        const cardExpiry = document.getElementById('card-expiry').value;
        const cardCVV = document.getElementById('card-cvv').value;
        
        if (!cardNumber || !cardName || !cardExpiry || !cardCVV) {
            showNotification('Please fill in all card details! ❌');
            return;
        }
        
        if (cardNumber.length < 15) {
            showNotification('Invalid card number! ❌');
            return;
        }
        
        if (cardCVV.length < 3) {
            showNotification('Invalid CVV! ❌');
            return;
        }
    }
    
    const orderData = {
        customer: {
            firstName: document.getElementById('checkout-firstname').value,
            lastName: document.getElementById('checkout-lastname').value,
            email: document.getElementById('checkout-email').value,
            phone: document.getElementById('checkout-phone').value
        },
        shipping: {
            address: document.getElementById('checkout-address').value,
            apartment: document.getElementById('checkout-apartment').value,
            city: document.getElementById('checkout-city').value,
            state: document.getElementById('checkout-state').value,
            zip: document.getElementById('checkout-zip').value,
            country: document.getElementById('checkout-country').value,
            method: selectedShippingMethod
        },
        payment: {
            method: selectedPaymentMethod
        },
        items: cart,
        notes: document.getElementById('order-notes').value,
        timestamp: new Date().toISOString()
    };
    
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(orderData);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    cart = [];
    saveCart();
    updateCartUI();
    
    showNotification('Order placed successfully! 🎉 Thank you for shopping with us!');
    
    this.reset();
    setTimeout(() => {
        backToShopping();
    }, 2000);
});

function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-24 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 bounce-in';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(-20px)';
        notification.style.transition = 'all 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

document.getElementById('contact-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const messageDiv = document.getElementById('form-message');
    messageDiv.innerHTML = '<p class="text-green-500 font-semibold">✅ Message sent! We\'ll get back to you soon!</p>';
    this.reset();
    setTimeout(() => {
        messageDiv.innerHTML = '';
    }, 5000);
});

function showAddProduct() {
    if (!isAdmin) {
        showNotification('Admin access required! 🔐');
        return;
    }
    const modal = document.getElementById('product-modal');
    const form = document.getElementById('product-form');
    const title = document.getElementById('product-modal-title');
    
    title.textContent = '➕ Add New Product';
    form.reset();
    document.getElementById('product-id').value = '';
    modal.classList.remove('hidden');
}

function editProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (product) {
        const modal = document.getElementById('product-modal');
        const title = document.getElementById('product-modal-title');
        
        title.textContent = '✏️ Edit Product';
        document.getElementById('product-id').value = product.id;
        document.getElementById('product-name').value = product.name;
        document.getElementById('product-price').value = product.price;
        document.getElementById('product-category').value = product.category;
        document.getElementById('product-description').value = product.description;
        document.getElementById('product-image').value = product.image;
        document.getElementById('product-stock').value = product.stock;
        
        modal.classList.remove('hidden');
    }
}

function updateStock(productId, change) {
    const product = products.find(p => p.id === productId);
    if (product) {
        const newStock = Math.max(0, product.stock + change);
        product.stock = newStock;
        saveProductToAPI(product);
    }
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        deleteProductFromAPI(productId);
    }
}

function closeProductModal() {
    document.getElementById('product-modal').classList.add('hidden');
}

document.getElementById('product-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const product = {
        id: document.getElementById('product-id').value ? 
             parseInt(document.getElementById('product-id').value) : null,
        name: document.getElementById('product-name').value,
        price: parseFloat(document.getElementById('product-price').value),
        category: document.getElementById('product-category').value,
        description: document.getElementById('product-description').value,
        image: document.getElementById('product-image').value,
        stock: parseInt(document.getElementById('product-stock').value) || 0
    };
    
    saveProductToAPI(product);
    closeProductModal();
});

function updateAdminDashboard() {
    if (!isAdmin) return;
    
    const categories = [...new Set(products.map(p => p.category))];
    document.getElementById('total-products').textContent = products.length;
    document.getElementById('total-users').textContent = JSON.parse(localStorage.getItem('users') || '[]').length;
    document.getElementById('total-categories').textContent = categories.length;
}

function exportData() {
    const data = {
        products: products,
        users: JSON.parse(localStorage.getItem('users') || '[]'),
        orders: JSON.parse(localStorage.getItem('orders') || '[]'),
        timestamp: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'paws-tails-data.json';
    link.click();
    URL.revokeObjectURL(url);
    
    showNotification('Data exported successfully! 📤');
}

function refreshProducts() {
    loadProductsFromAPI();
    showNotification('Products refreshed! 🔄');
}

function toggleAccount() {
    const modal = document.getElementById('account-modal');
    modal.classList.toggle('hidden');
    updateAccountUI();
}

function showLogin() {
    document.getElementById('login-form').classList.remove('hidden');
    document.getElementById('signup-form').classList.add('hidden');
    document.getElementById('admin-login-form').classList.add('hidden');
    document.getElementById('auth-message').innerHTML = '';
}

function showSignup() {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('signup-form').classList.remove('hidden');
    document.getElementById('admin-login-form').classList.add('hidden');
    document.getElementById('auth-message').innerHTML = '';
}

function showAdminLogin() {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('signup-form').classList.add('hidden');
    document.getElementById('admin-login-form').classList.remove('hidden');
    document.getElementById('auth-message').innerHTML = '';
}

function handleLogin() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const messageDiv = document.getElementById('auth-message');

    if (!email || !password) {
        messageDiv.innerHTML = '<p class="text-red-500 font-semibold">❌ Please fill in all fields!</p>';
        return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        currentUser = { name: user.name, email: user.email, isAdmin: false };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        isAdmin = false;
        updateAccountUI();
        toggleAccount();
        showNotification(`Welcome back, ${user.name}! 🎉`);
        document.getElementById('login-email').value = '';
        document.getElementById('login-password').value = '';
        messageDiv.innerHTML = '';
    } else {
        messageDiv.innerHTML = '<p class="text-red-500 font-semibold">❌ Invalid email or password!</p>';
    }
}

function handleAdminLogin() {
    const email = document.getElementById('admin-email').value;
    const password = document.getElementById('admin-password').value;
    const messageDiv = document.getElementById('auth-message');

    const adminEmail = 'admin@pawsandtails.com';
    const adminPassword = 'admin123';

    if (!email || !password) {
        messageDiv.innerHTML = '<p class="text-red-500 font-semibold">❌ Please fill in all fields!</p>';
        return;
    }

    if (email === adminEmail && password === adminPassword) {
        currentUser = { name: 'Admin User', email: email, isAdmin: true };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        isAdmin = true;
        updateAccountUI();
        toggleAccount();
        showNotification('Admin access granted! 🛡️');
        document.getElementById('admin-email').value = '';
        document.getElementById('admin-password').value = '';
        messageDiv.innerHTML = '';
    } else {
        messageDiv.innerHTML = '<p class="text-red-500 font-semibold">❌ Invalid admin credentials!</p>';
    }
}

function handleSignup() {
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirm = document.getElementById('signup-confirm').value;
    const messageDiv = document.getElementById('auth-message');

    if (!name || !email || !password || !confirm) {
        messageDiv.innerHTML = '<p class="text-red-500 font-semibold">❌ Please fill in all fields!</p>';
        return;
    }

    if (password !== confirm) {
        messageDiv.innerHTML = '<p class="text-red-500 font-semibold">❌ Passwords don\'t match!</p>';
        return;
    }

    if (password.length < 6) {
        messageDiv.innerHTML = '<p class="text-red-500 font-semibold">❌ Password must be at least 6 characters!</p>';
        return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    if (users.find(u => u.email === email)) {
        messageDiv.innerHTML = '<p class="text-red-500 font-semibold">❌ Email already registered!</p>';
        return;
    }

    users.push({ name, email, password, isAdmin: false });
    localStorage.setItem('users', JSON.stringify(users));

    currentUser = { name, email, isAdmin: false };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    isAdmin = false;
    
    updateAccountUI();
    toggleAccount();
    showNotification(`Welcome to the pack, ${name}! 🎉`);
    
    document.getElementById('signup-name').value = '';
    document.getElementById('signup-email').value = '';
    document.getElementById('signup-password').value = '';
    document.getElementById('signup-confirm').value = '';
    messageDiv.innerHTML = '';
}

function handleLogout() {
    currentUser = null;
    isAdmin = false;
    localStorage.removeItem('currentUser');
    updateAccountUI();
    showNotification('Logged out successfully! Come back soon! 👋');
    toggleAccount();
}

function updateAccountUI() {
    const authView = document.getElementById('auth-view');
    const profileView = document.getElementById('profile-view');
    const accountLabel = document.getElementById('account-label');
    const homeHero = document.getElementById('home-hero');
    const shopHero = document.getElementById('shop-hero');
    const productsSection = document.getElementById('products');
    const contactSection = document.getElementById('contact-us');
    const adminSection = document.getElementById('admin');
    const checkoutPage = document.getElementById('checkout-page');
    const body = document.getElementById('body-class');

    if (currentUser) {
        authView.classList.add('hidden');
        profileView.classList.remove('hidden');
        document.getElementById('profile-name').textContent = `Welcome, ${currentUser.name}!`;
        document.getElementById('profile-email').textContent = currentUser.email;
        accountLabel.textContent = currentUser.name.split(' ')[0];
        
        homeHero.classList.add('hidden');
        shopHero.classList.remove('hidden');
        productsSection.classList.remove('hidden');
        contactSection.classList.remove('hidden');
        checkoutPage.classList.add('hidden');
        
        if (isAdmin) {
            adminSection.classList.remove('hidden');
            body.classList.add('is-admin');
        } else {
            adminSection.classList.add('hidden');
            body.classList.remove('is-admin');
        }
    } else {
        authView.classList.remove('hidden');
        profileView.classList.add('hidden');
        accountLabel.textContent = 'Account';
        showLogin();
        
        homeHero.classList.remove('hidden');
        shopHero.classList.add('hidden');
        productsSection.classList.add('hidden');
        contactSection.classList.add('hidden');
        adminSection.classList.add('hidden');
        checkoutPage.classList.add('hidden');
        body.classList.remove('is-admin');
    }
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});