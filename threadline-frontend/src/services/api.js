
const API_URL = "http://localhost:5000/api";

// ==========================================
// ADMIN API REQUEST
// ==========================================

export const apiRequest = async (endpoint, options = {}) => {
    const token = sessionStorage.getItem("atuzaToken");

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
            ...(token && {
                Authorization: `Bearer ${token}`,
            }),
        },
    });

    const data = await response.json();

    if (response.status === 401) {
        sessionStorage.removeItem("atuzaToken");
        sessionStorage.removeItem("atuzaAdmin");

        window.location.assign("/login");

        throw new Error("Your session has expired. Please log in again.");
    }

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
};

// ==========================================
// CUSTOMER API REQUEST
// ==========================================

export const customerApiRequest = async (endpoint, options = {}) => {
    const token = sessionStorage.getItem("atuzaCustomerToken");

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
            ...(token && {
                Authorization: `Bearer ${token}`,
            }),
        },
    });

    const data = await response.json();

    if (response.status === 401) {
        sessionStorage.removeItem("atuzaCustomerToken");
        sessionStorage.removeItem("atuzaCustomer");

        throw new Error("Please log in to continue.");
    }

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
};

// ==========================================
// ORDERS (ADMIN)
// ==========================================

export const getAllOrders = () =>
    apiRequest("/admin/orders");

export const updateOrderStatus = (orderId, status) =>
    apiRequest(`/admin/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
    });

// ==========================================
// PRODUCTS
// ==========================================

export const getAllProducts = () =>
    apiRequest("/products");

export const getProductById = (productId) =>
    apiRequest(`/products/${productId}`);

export const createProduct = (productData) =>
    apiRequest("/products", {
        method: "POST",
        body: JSON.stringify(productData),
    });

export const updateProduct = (productId, productData) =>
    apiRequest(`/products/${productId}`, {
        method: "PUT",
        body: JSON.stringify(productData),
    });

export const deleteProduct = (productId) =>
    apiRequest(`/products/${productId}`, {
        method: "DELETE",
    });

// ==========================================
// INVENTORY / PRODUCT VARIANTS (ADMIN)
// ==========================================

// Get all variants of a product
export const getProductVariants = (productId) =>
    apiRequest(`/variants/${productId}`);

// Create a single variant
export const createVariant = (variantData) =>
    apiRequest("/variants", {
        method: "POST",
        body: JSON.stringify(variantData),
    });

// Create multiple variants at once
export const createBulkVariants = (productId, variants) =>
    apiRequest("/variants/bulk", {
        method: "POST",
        body: JSON.stringify({ productId, variants }),
    });

// Update stock of an existing variant
export const updateVariantStock = (variantId, stock) =>
    apiRequest(`/variants/${variantId}/stock`, {
        method: "PATCH",
        body: JSON.stringify({ stock }),
    });


// ==========================================
// CATEGORIES
// ==========================================

export const getAllCategories = () =>
    apiRequest("/categories");

export const createCategory = (name) =>
    apiRequest("/categories", {
        method: "POST",
        body: JSON.stringify({ name }),
    });

export const updateCategory = (id, name) =>
    apiRequest(`/categories/${id}`, {
        method: "PUT",
        body: JSON.stringify({ name }),
    });

export const deleteCategory = (id) =>
    apiRequest(`/categories/${id}`, {
        method: "DELETE",
    });

// ==========================================
// CUSTOMERS (ADMIN)
// ==========================================

export const getAllCustomers = () =>
    apiRequest("/users");

// ==========================================
// CUSTOMER CART
// ==========================================

export const getCart = () =>
    customerApiRequest("/cart");

export const addToCart = (variantId, quantity = 1) =>
    customerApiRequest("/cart/items", {
        method: "POST",
        body: JSON.stringify({ variantId, quantity }),
    });

export const updateCartItem = (itemId, quantity) =>
    customerApiRequest(`/cart/items/${itemId}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity }),
    });

export const removeCartItem = (itemId) =>
    customerApiRequest(`/cart/items/${itemId}`, {
        method: "DELETE",
    });
// CUSTOMER CHECKOUT
export const checkout = (deliveryDetails) =>
    customerApiRequest("/orders/checkout", {
        method: "POST",
        body: JSON.stringify(deliveryDetails),
    });
export const createPaymentSession = (deliveryDetails) =>
    customerApiRequest("/payments/create-session", {
        method: "POST",
        body: JSON.stringify(deliveryDetails),
    });
// CUSTOMER ORDER HISTORY
export const getUserOrders = () =>
    customerApiRequest("/orders");

// WISHLIST APIs

export const getWishlist = () =>
    customerApiRequest("/wishlist");

export const addToWishlist = (productId) =>
    customerApiRequest("/wishlist/items", {
        method: "POST",
        body: JSON.stringify({ productId }),
    });

export const removeFromWishlist = (itemId) =>
    customerApiRequest(`/wishlist/items/${itemId}`, {
        method: "DELETE",
    });

export const clearWishlist = () =>
    customerApiRequest("/wishlist/clear", {
        method: "DELETE",
    });
