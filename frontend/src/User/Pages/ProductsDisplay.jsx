
import React, { useState, useEffect, useContext } from "react";
import styles from "../Styles/ProductsDisplay.module.css";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";
import { getProducts, addToCart } from "../../api";
import { ProductContext } from "../context/ProductContext";
import { useNavigate, useParams } from "react-router-dom";

function ProductsDisplay() {
    const { category } = useParams();

    const [products, setProducts] = useState([]);
    const [cartMessage, setCartMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(null);

    const { setSelectedProduct } = useContext(ProductContext);
    const navigate = useNavigate();

    // ---------------- FETCH PRODUCTS ----------------
    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);

            try {
                const res = await getProducts();
                const allProducts = res.data || [];

                if (category && category !== "All") {
                    setProducts(
                        allProducts.filter(
                            (product) => product.category === category
                        )
                    );
                } else {
                    setProducts(allProducts);
                }

            } catch (err) {
                console.error("Failed to fetch products:", err);
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [category]);

    // ---------------- ADD TO CART ----------------
    const handleAddToCart = async (product) => {
        const token = localStorage.getItem("token");

        if (!token) {
            setCartMessage("Please login to add items to cart");
            return;
        }

        setAdding(product._id);

        try {
            await addToCart(product._id, 1);

            setCartMessage(`${product.title} added to cart!`);

            setTimeout(() => setCartMessage(""), 2000);

        } catch (err) {
            console.error("Add to cart error:", err);
            setCartMessage("Failed to add item to cart");

        } finally {
            setAdding(null);
        }
    };

    // ---------------- OPEN PRODUCT ----------------
    const openProduct = (product) => {
        setSelectedProduct(product);
        navigate("/product");
    };

    // ---------------- LOADING ----------------
    if (loading) {
        return (
            <p style={{ textAlign: "center", marginTop: "100px" }}>
                Loading...
            </p>
        );
    }

    // ---------------- EMPTY PRODUCTS ----------------
    if (products.length === 0) {
        return (
            <>
                <Navbar />

                <div className={styles.wrapper}>
                    <p style={{ textAlign: "center", marginTop: "100px" }}>
                        No products available.
                    </p>
                </div>

                <Footer />
            </>
        );
    }

    return (
        <>
            <Navbar />

            <div className={styles.wrapper}>
                <header className={styles.header}>
                    <h1>TIMELESS COLLECTION</h1>

                    <p>
                        No trends, no validation—just original street identity.
                        “Street Aura” isn’t about fitting in, it’s about standing apart.
                    </p>

                    <div className={styles.meta}>
                        <span>Sort by: Featured</span>
                        <span>{products.length} Products</span>
                    </div>

                    {cartMessage && (
                        <p className={styles.cartMessage}>
                            {cartMessage}
                        </p>
                    )}
                </header>

                {/* PRODUCT GRID */}
                <div className={styles.grid}>
                    {products.map((p) => (
                        <div
                            key={p._id}
                            className={styles.card}
                            onClick={() => openProduct(p)}
                            style={{ cursor: "pointer" }}
                        >
                            <div className={styles.imageContainer}>
                                <img
                                    src={p.image}
                                    alt={p.title || "Product"}
                                    onError={() =>
                                        console.error(
                                            "Failed to load product image:",
                                            p.image
                                        )
                                    }
                                />

                                <span
                                    className={`${styles.badge} ${
                                        p.quantity === 0
                                            ? styles.soldOut
                                            : ""
                                    }`}
                                >
                                    {p.quantity === 0
                                        ? "Sold Out"
                                        : "20% OFF"}
                                </span>
                            </div>

                            <div className={styles.info}>
                                <h3>{p.title}</h3>

                                <p className={styles.price}>
                                    <span className={styles.oldPrice}>
                                        Rs {(p.price * 1.2).toFixed(0)}
                                    </span>{" "}
                                    Rs {p.price}
                                </p>

                                <button
                                    className={styles.btn}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleAddToCart(p);
                                    }}
                                    disabled={
                                        p.quantity === 0 ||
                                        adding === p._id
                                    }
                                >
                                    {p.quantity === 0
                                        ? "Sold Out"
                                        : adding === p._id
                                            ? "Adding..."
                                            : "Add to Cart"}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <Footer />
        </>
    );
}

export default ProductsDisplay;
