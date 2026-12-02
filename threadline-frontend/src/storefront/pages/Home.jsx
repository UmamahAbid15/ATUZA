
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllProducts } from "../../services/api";
import ProductCard from "../components/ProductCard";

function Home() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await getAllProducts();
                setProducts(data.products || []);
            } catch (error) {
                console.error("Unable to load products:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const featuredProducts = products.slice(0, 4);

    return (
        <main className="store-home">

            {/* HERO SECTION */}
            <section className="hero-section">
                <div className="hero-content">
                    <p className="hero-eyebrow">
                        THE ART OF EVERYDAY STYLE
                    </p>

                    <h1>
                        Style is a way
                        <br />
                        to express <span>yourself.</span>
                    </h1>

                    <p className="hero-description">
                        Discover contemporary essentials designed
                        for effortless everyday elegance.
                    </p>

                    <Link to="/shop" className="hero-button">
                        EXPLORE COLLECTION
                    </Link>
                </div>
                 
                <div className="hero-image">
                    <img
                        src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1400&q=85"
                        alt="ATUZA contemporary fashion collection"
                    />
                    <Link to="/shop" className="hero-collection-link">

                    <div className="hero-image-label">
                        <span>01 / NEW SEASON</span>
                        <span>ATUZA COLLECTION</span>
                    </div>
                    </Link>
                </div>
            </section>

            {/* COLLECTION SECTION */}
            <section className="collection-section">

                <div className="store-section-heading">
                    <div>
                        <p className="store-eyebrow">EXPLORE ATUZA</p>
                        <h2>Discover Your Style</h2>
                    </div>

                    <Link to="/shop" className="text-link">
                        VIEW ALL COLLECTIONS →
                    </Link>
                </div>

                <div className="collection-grid">

                    <Link
                        to="/shop?category=Women"
                        className="collection-card"
                    >
                        <img
                            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&q=85"
                            alt="Women's fashion collection"
                        />
                        <div className="collection-overlay">
                            <span>01</span>
                            <h3>WOMEN</h3>
                            <p>Explore collection →</p>
                        </div>
                    </Link>

                    <Link
                        to="/shop?category=Men"
                        className="collection-card"
                    >
                        <img
                            src="https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=900&q=85"
                            alt="Men's fashion collection"
                        />
                        <div className="collection-overlay">
                            <span>02</span>
                            <h3>MEN</h3>
                            <p>Explore collection →</p>
                        </div>
                    </Link>

                    <Link
                        to="/shop?category=Accessories"
                        className="collection-card"
                    >
                        <img
                            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900&q=85"
                            alt="Fashion accessories collection"
                        />
                        <div className="collection-overlay">
                            <span>03</span>
                            <h3>ACCESSORIES</h3>
                            <p>Explore collection →</p>
                        </div>
                    </Link>

                </div>
            </section>

            {/* FEATURED PRODUCTS */}
            <section className="featured-section">

                <div className="store-section-heading">
                    <div>
                        <p className="store-eyebrow">SELECTED FOR YOU</p>
                        <h2>Featured Pieces</h2>
                    </div>

                    <Link to="/shop" className="text-link">
                        SHOP ALL →
                    </Link>
                </div>

                {loading ? (
                    <p className="store-loading">
                        Loading our collection...
                    </p>
                ) : featuredProducts.length === 0 ? (
                    <p className="store-loading">
                        New pieces are coming soon.
                    </p>
                ) : (
                    <div className="store-product-grid">
                        {featuredProducts.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                            />
                        ))}
                    </div>
                )}

            </section>

            {/* BRAND STATEMENT */}
            <section className="brand-statement">
                <p className="store-eyebrow">THE ATUZA PHILOSOPHY</p>

                <h2>
                    Less, but better.
                    <br />
                    <span>Always in style.</span>
                </h2>

                <p>
                    Thoughtfully selected fashion. Timeless expression.
                    A style that feels entirely your own.
                </p>

                <Link to="/shop" className="statement-link">
                    DISCOVER ATUZA →
                </Link>
            </section>

        </main>
    );
}

export default Home;
