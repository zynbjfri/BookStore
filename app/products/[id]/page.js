import AddToCartButton from "@/app/components/home/AddToCartButton";
import Description from "@/app/components/home/Description";
import ProductDetails from "@/app/components/home/ProductDetails";
import ProductGallery from "@/app/components/home/ProductGallery";
import RelatedProducts from "@/app/components/home/RelatedProducts";
import ProductComments from "@/app/components/home/ProductComment";
import Breadcrumb from "@/app/components/home/Breadcrumb";
import React from "react";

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

const SingleProduct = async ({ params }) => {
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
    <main className="bg-singleProduct margin-top">
      <section className="breadcrumb">
        <Breadcrumb name={product.name} category={product.category} />
      </section>

      <section className="mt-4 container-xxl">
        <section className="row justify-content-between ms-3">
          {/* گالری تصاویر */}
          <section className="col-md-3 ms-2">
            {product.imageUrl && <ProductGallery images={product.imageUrl} />}
          </section>

          {/* جزئیات محصول */}
          <section className="col-md-5">
            <ProductDetails
              name={product.name}
              author={product.author}
              category={product.category}
              book={product.bookId}
              product={product}
            />
          </section>

          {/* قیمت و دکمه افزودن به سبد */}
          <section className="col-md-3 me-5">
            <section className="bg-light-subtle rounded-4 cart-total-price p-3">
              <h3 className="text-center mb-3">الکترونیکی</h3>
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
        {product.description && (
          <section>
            <Description
              description={product.description}
              name={product.name}
            />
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
