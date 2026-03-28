import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authFetch } from "../utils/auth";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);

    // Memoized fetch function
    const fetchCart = useCallback(async () => {
        setLoading(true);
        try {
            const res = await authFetch(`${BASEURL}/api/cart/`);
            if (res.ok) {
                const data = await res.json();
                setCartItems(data.items || []);
                setTotal(data.total || 0);
            }
        } catch (error) {
            console.error("Error fetching cart:", error);
        } finally {
            setLoading(false);
        }
    }, [BASEURL]);

    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    const addToCart = async (productId) => {
        try {
            const res = await authFetch(`${BASEURL}/api/cart/add/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ product_id: productId }),
            });
            if (res.ok) fetchCart();
        } catch (error) {
            console.error("Error adding to cart:", error);
        }
    };

    const removeFromCart = async (itemId) => {
        try {
            const res = await authFetch(`${BASEURL}/api/cart/remove/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ item_id: itemId }),
            });
            if (res.ok) fetchCart();
        } catch (error) {
            console.error("Error removing from cart:", error);
        }
    };

    const updateQuantity = async (itemId, quantity) => {
        if (quantity < 1) return removeFromCart(itemId);
        
        try {
            const res = await authFetch(`${BASEURL}/api/cart/update/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ item_id: itemId, quantity }),
            });
            if (res.ok) fetchCart();
        } catch (error) {
            console.error("Error updating quantity:", error);
        }
    };

    const clearCart = async () => {
        // Ideally, call a DELETE/POST endpoint on your BE here too
        setCartItems([]);
        setTotal(0);
    };

    return (
        <CartContext.Provider
            value={{ cartItems, total, loading, addToCart, removeFromCart, updateQuantity, clearCart, refreshCart: fetchCart }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error("useCart must be used within a CartProvider");
    }
    return context;
};