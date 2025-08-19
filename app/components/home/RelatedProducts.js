"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { FaCartPlus } from "react-icons/fa";
import { useCart } from "@/app/context/CartContext";

const PrevArrow = ({ onClick }) => (
  <button
    onClick={onClick}
    style={{
      position: "absolute",
      top: "50%",
      left: "-16px",
      transform: "translateY(-50%)",
      background: "#64258e",
      color: "white",
      border: "none",
      borderRadius: "10%",
      width: "25px",
      height: "25px",
      cursor: "pointer",
      zIndex: 2,
    }}
  >
    ‹
  </button>
);

const NextArrow = ({ onClick }) => (
  <button
    onClick={onClick}
    style={{
      position: "absolute",
      top: "50%",
      right: "-16px",
      transform: "translateY(-50%)",
      background: "#64258e",
      color: "white",
      border: "none",
      borderRadius: "10%",
      width: "25px",
      height: "25px",
      cursor: "pointer",
      zIndex: 2,
    }}
  >
    ›
  </button>
);

const RelatedProducts = ({ categoryId }) => {
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();
  const [localError, setLocalError] = useState(null);

  useEffect(() => {
    if (!categoryId) return;

    const fetchRelatedProducts = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_URL}/api/products/home/related?category=${categoryId}`
        );
        if (!res.ok) throw new Error("خطا در دریافت کالاهای مرتبط");

        const data = await res.json();
        if (!Array.isArray(data)) throw new Error("اطلاعات نامعتبر است");

        setRelatedProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRelatedProducts();
  }, [categoryId]);

  // ✅ تابع افزودن به سبد خرید
  const handleAddToCart = async (productId) => {
    setLocalError(null);
    try {
      await addToCart(productId, 1);
    } catch (err) {
      setLocalError("افزودن به سبد خرید با خطا مواجه شد");
    }
  };

  if (loading) return <p>در حال بارگذاری...</p>;
  if (error) return <p>{error}</p>;

  const settings = {
    dots: false,
    arrows: true,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    infinite: relatedProducts.length > 4,
    speed: 500,
    slidesToShow: Math.min(5, relatedProducts.length),
    slidesToScroll: 1,
    rtl: true,
    responsive: [
      { breakpoint: 992, settings: { slidesToShow: 3 } },
      { breakpoint: 768, settings: { slidesToShow: 2 } },
      { breakpoint: 576, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <section className="mb-4">
      <section className="container-xxl">
        <section className="row">
          <section className="col">
            <section className="content-header d-flex justify-content-between align-items-center">
              <h4 className="content-header-title mt-5">کالاهای مرتبط</h4>
            </section>
            <section className="content-wrapper rounded-2 position-relative text-center bg-light p-3">
              <Slider {...settings}>
                {relatedProducts.map((product) => (
                  <section className="item" key={product._id}>
                    <section className="product border rounded p-2 text-center bg-light">
                      <Link
                        className="product-link"
                        href={`/products/${product._id}`}
                      >
                        <section className="img-relatedProducts">
                          <Image
                            src={product.imageUrl}
                            width={190}
                            height={220}
                            alt={product.name || "تصویر محصول"}
                            style={{ borderRadius: "5px" }}
                          />
                        </section>
                        <section>
                          <h6 className="product-name">{product.name}</h6>
                        </section>
                        <section
                          className="text-author"
                          style={{ minHeight: "20px" }}
                        >
                          <span>{product.author || "\u00A0"}</span>{" "}
                          {/* \u00A0 فاصله غیرقابل‌شکست */}
                        </section>
                        <section
                          className="product-price text-productPrice mt-2"
                          style={{ minHeight: "20px" }}
                        >
                          {typeof product.price === "number"
                            ? product.price.toLocaleString() + " تومان"
                            : "\u00A0"}
                        </section>
                      </Link>
                      <a
                        onClick={() => handleAddToCart(product._id)}
                        data-bs-toggle="tooltip"
                        data-bs-placement="left"
                        title="افزودن به سبد خرید"
                        className="add-to-cart-btn mt-2"
                      >
                        <FaCartPlus />
                      </a>
                    </section>
                  </section>
                ))}
              </Slider>
            </section>
          </section>
        </section>
      </section>
    </section>
  );
};

export default RelatedProducts;
