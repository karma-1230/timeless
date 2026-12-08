
import React from "react";
import { Link } from "react-router-dom";
import styles from "../Styles/HeroSection.module.css";

function HeroSection() {
    return (
        <section className={styles.heroSection}>
            <div className="container-fluid p-0">

                {/* Desktop View */}
                <div className={`row g-0 ${styles.heroRow} d-none d-md-flex`}>

                    {/* Left Curtain */}
                    <div className={`col-md-4 d-flex justify-content-center p-0 ${styles.leftCurtain}`}>
                        <img
                            src="/images/left.jpg"
                            alt="Left Banner"
                            className={styles.image}
                        />
                    </div>

                    {/* Center Content */}
                    <div className={`col-md-4 d-flex flex-column justify-content-center ${styles.centerContent}`}>
                        <h1 className={styles.title}>Timeless</h1>

                        <Link
                            to="/products/All"
                            className={`btn btn-lg mt-3 ${styles.button}`}
                        >
                            Shop Now
                        </Link>
                    </div>

                    {/* Right Curtain */}
                    <div className={`col-md-4 d-flex justify-content-center p-0 ${styles.rightCurtain}`}>
                        <img
                            src="/images/right.jpg"
                            alt="Right Banner"
                            className={styles.image}
                        />
                    </div>

                </div>

                {/* Mobile View */}
                <div className={`d-block d-md-none ${styles.mobileContainer}`}>
                    <img
                        src="/images/left.jpg"
                        alt="Mobile Banner"
                        className={styles.mobileImage}
                    />

                    <div className={`position-absolute top-50 start-50 translate-middle ${styles.mobileContent}`}>
                        <h1 className={styles.mobileTitle}>Timeless</h1>

                        <Link
                            to="/products/All"
                            className={`btn btn-lg mt-3 ${styles.button}`}
                        >
                            Shop Now
                        </Link>
                    </div>
                </div>

            </div>
        </section>
    );
}

export default HeroSection;
