
import { useEffect, useState } from "react";
import axios from "axios";
import styles from "../Styles/Checkout.module.css";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";

export default function Checkout() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    setLoading(false);
                    return;
                }

                const res = await axios.get(
                    "https://timeless-backend.vercel.app/user/me",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setUser(res.data.user);

            } catch (err) {
                console.error("Error fetching user:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    // ---------------- CHECKOUT ----------------
    const handleOrderNow = async () => {
        if (!user?.cart || user.cart.length === 0) return;

        try {
            const token = localStorage.getItem("token");

            const lineItems = user.cart.map((item) => ({
                productId: item.product._id,
                name: item.product.title,
                description: item.product.description,
                amount: item.product.price * 100,
                currency: "pkr",
                quantity: item.quantity,
            }));

            const res = await axios.post(
                "https://timeless-backend.vercel.app/order/create-checkout-session",
                { lineItems },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            window.location.href = res.data.url;

        } catch (err) {
            const errorData = err.response?.data;
            const errorMessage =
                errorData?.error || errorData?.message || err.message;

            console.error("Checkout error:", {
                status: err.response?.status,
                data: errorData,
                error: err,
            });
            alert(`Error creating checkout session: ${errorMessage}`);
        }
    };

    if (loading) {
        return (
            <p style={{ textAlign: "center", marginTop: "100px" }}>
                Loading...
            </p>
        );
    }

    if (!user) {
        return (
            <p style={{ textAlign: "center", marginTop: "100px" }}>
                Please log in to checkout.
            </p>
        );
    }

    // ---------------- TOTAL PRICE ----------------
    const totalPrice = user.cart?.reduce(
        (acc, item) =>
            acc + (item.product?.price || 0) * item.quantity,
        0
    );

    return (
        <>
            <Navbar />

            <div className={styles.container}>
                <h2 className={styles.title}>Checkout</h2>

                {user.cart?.length > 0 ? (
                    <>
                        <div className={styles.cartItems}>
                            {user.cart.map((item, idx) => (
                                <div
                                    key={item.product?._id || idx}
                                    className={styles.cartItem}
                                >
                                    {/* PRODUCT IMAGE */}
                                    <img
                                        src={item.product?.image}
                                        alt={item.product?.title || "Product"}
                                    />

                                    <div className={styles.details}>
                                        <h5>{item.product?.title}</h5>

                                        <p>
                                            Quantity: {item.quantity}
                                        </p>

                                        <p>
                                            Price: PKR {item.product?.price}
                                        </p>

                                        <p>
                                            Subtotal: PKR {
                                                (item.product?.price || 0) *
                                                item.quantity
                                            }
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className={styles.summary}>
                            <h4>Total: PKR {totalPrice}</h4>

                            <button
                                className={styles.orderBtn}
                                onClick={handleOrderNow}
                            >
                                Checkout
                            </button>
                        </div>
                    </>
                ) : (
                    <p>Your cart is empty.</p>
                )}
            </div>

            <Footer />
        </>
    );
}
