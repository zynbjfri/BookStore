"use client";
import React, { useEffect, useState } from "react";
import moment from "moment-jalaali";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// فلش قبلی
const PrevArrow = ({ onClick }) => (
  <button
    className="custom-arrow prev"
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

// فلش بعدی
const NextArrow = ({ onClick }) => (
  <button
    className="custom-arrow next"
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

const ProductComments = ({ productId }) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!productId) return;

    const fetchComments = async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
        console.log("Fetching comments for product:", productId);

        const res = await fetch(`${baseUrl}/api/comments?product=${productId}`);
        if (!res.ok) throw new Error("خطا در دریافت نظرات");

        const data = await res.json();
        if (!Array.isArray(data))
          throw new Error("داده نامعتبر از سرور دریافت شد");

        setComments(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [productId]);

  if (loading) return <p>در حال بارگذاری نظرات...</p>;
  if (error) return <p>{error}</p>;

  const filteredComments = comments.filter(
    (comment) => comment.productName?._id === productId
  );

  const isSingleComment = filteredComments.length === 1;

  const settings = {
    dots: false,
    arrows: true,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    infinite: filteredComments.length > 3,
    speed: 500,
    slidesToShow: Math.min(4, filteredComments.length),
    slidesToScroll: 1,
    rtl: true,
    responsive: [
      {
        breakpoint: 992,
        settings: { slidesToShow: Math.min(2, filteredComments.length) },
      },
      { breakpoint: 768, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <section className="mb-4">
      <section className="container-xxl">
        <section className="row">
          <section className="col">
            <section className="content-header d-flex justify-content-between align-items-center">
              <h4 className="content-header-title mt-5">نظرات کاربران</h4>
            </section>

            <section
              className={`content-wrapper bg-light p-3 rounded-2 position-relative ${
                filteredComments.length < 4 ? "few-comments" : ""
              }`}
            >
              {filteredComments.length === 0 ? (
                <p>هیچ نظری ثبت نشده است.</p>
              ) : (
                <Slider {...settings}>
                  {filteredComments.map((comment) => (
                    <section
                      key={comment._id}
                      className="comment-card bg-light-subtle border rounded-2"
                    >
                      <section className="rounded p-2 m-2 text-center h-100">
                        <strong className="d-block mb-1">
                          {comment.user
                            ? `${comment.user.firstname} ${comment.user.lastname}`
                            : "کاربر ناشناس"}
                        </strong>
                        <span className="text-productDetail d-block mb-2">
                          {"★".repeat(comment.rating)}
                        </span>
                        <p className="mb-2">{comment.commentText}</p>
                        <small className="text-muted">
                          {moment(comment.createdAt).format(
                            "jYYYY/jMM/jDD HH:mm"
                          )}
                        </small>
                      </section>
                    </section>
                  ))}
                </Slider>
              )}
            </section>
          </section>
        </section>
      </section>
    </section>
  );
};

export default ProductComments;
