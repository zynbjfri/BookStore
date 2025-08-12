import Image from "next/image";
import React from "react";

const ProductGallery = ({ images }) => {
  const mainImage =
    Array.isArray(images) && images.length > 0 ? images[0] : images;

  return (
    <section className="">
      <section>
        <section className="product-image-wrapper">
          <Image
            src={mainImage}
            alt="تصویر محصول"
            width={270}
            height={380}
            className="img-productGallery"
          />
          <div className="product-overlay"></div>
        </section>
        <section className="">
          {/* آینده: نمایش thumbnail ها از آرایه images */}
        </section>
      </section>
    </section>
  );
};

export default ProductGallery;
