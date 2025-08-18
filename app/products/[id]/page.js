import AddToCartButton from "@/app/components/home/AddToCartButton";
import ProductDetails from "@/app/components/home/ProductDetails";
import RelatedProducts from "@/app/components/home/RelatedProducts";
import ProductComments from "@/app/components/home/ProductComment";
import Breadcrumb from "@/app/components/home/Breadcrumb";
import React from "react";
import Image from "next/image";

async function getProductData(id) {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/products/home/${id}`,
      {
        next: { revalidate: 60 },
        cache: "force-cache",
      }
    );
    if (!res.ok) return null;
    return res.json();
  } catch (err) {
    console.error("Error fetching product:", err);
    return null;
  }
}

const SingleProduct = async ({ params, name }) => {
  const { id } = await params;
  const data = await getProductData(id);

  if (!data || !data.product) {
    return (
      <main className="bg-singleProduct">
        <section className="container-xxl py-5">
          <h2 className="text-center text-danger">
            محصولی با این مشخصات پیدا نشد
          </h2>
        </section>
      </main>
    );
  }

  const { product } = data;

  return (
    <main className="bg-singleProduct ">
      <section className="breadcrumb">
        <Breadcrumb name={product.name} category={product.category} />
      </section>

      <section className="mt-4 container-xxl">
        <section className="row gy-4 align-items-start product-wrapper">
          {/* تصاویر */}
          <section className="col-12 col-md-6 col-lg-3 text-center">
            <Image
              src={product.imageUrl}
              width={210}
              height={320}
              alt={product.name || "تصویر محصول"}
              className="img-fluid rounded"
            />
          </section>

          {/* جزئیات محصول */}
          <section className=" col-12 col-md-6 col-lg-5">
            <ProductDetails
<<<<<<< HEAD
              name={product.name}
=======
              name={
                <span className="product-details-name">{product.name}</span>
              }
>>>>>>> 45a6550a4730bb6f60a6ef5c8b1d599d586fa637
              author={product.author}
              category={product.category}
              product={product}
            />
          </section>

          {/* قیمت و دکمه افزودن به سبد */}
          <section className="col-12 col-lg-4">
            <section className="bg-light-subtle rounded-4 cart-total-price p-3">
              <h5 className="text-center mb-3">الکترونیکی</h5>
              <section className="border-bottom mb-3"></section>

              <section className="d-flex justify-content-between align-items-center">
                <p className="text-muted text-cart">قیمت کالا</p>
                <p className="text-muted">
                  {typeof product.price === "number"
                    ? product.price.toLocaleString()
                    : "نامشخص"}{" "}
                  <span className="small">تومان</span>
                </p>
              </section>

              <section className="d-flex justify-content-between align-items-center">
                <p className="text-muted text-cart">تخفیف کالا</p>
                <p className="text-danger fw-bolder">
                  0 <span className="small">تومان</span>
                </p>
              </section>

              <section className="border-bottom mb-3"></section>

              <section className="d-flex justify-content-end align-items-center">
                <p className="fw-bolder">
                  {typeof product.price === "number"
                    ? product.price.toLocaleString()
                    : "نامشخص"}{" "}
                  <span className="small">تومان</span>
                </p>
              </section>

              {product._id && <AddToCartButton productId={product._id} />}
            </section>
          </section>
        </section>

        {/* توضیحات */}
        {product?.description?.trim() && (
          <section className="mt-5">
            <h5 className="pt-3 ps-3">
              {" "}
              معرفی کتاب {product.name || "نا مشخص"}
            </h5>
            <p className="text-description">
              <span>{product.description}</span>
            </p>
          </section>
        )}

        {/* نظرات */}
        <section>
          <ProductComments productId={product._id} />
        </section>

        {/* محصولات مرتبط */}
        <section>
          {product.category?._id && (
            <RelatedProducts categoryId={product.category._id} />
          )}
        </section>
      </section>
    </main>
  );
};

export default SingleProduct;
