export async function getDiscountedProducts(filters = {}, sortOrder = "asc") {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/products`, {
    cache: "no-cache",
  });

  if (!res.ok) {
    throw new Error("خطا در دریافت محصولات تخفیف‌دار");
  }

  let products = await res.json();

  if (!Array.isArray(products)) {
    throw new Error("فرمت داده‌ها نامعتبر است");
  }

  // فیلتر کردن محصولاتی که قیمت تخفیفی معتبر و بزرگ‌تر از صفر دارند
  products = products.filter(
    (product) =>
      product.saleStatus === true &&
      product.discountedPrice &&
      product.discountedPrice > 0 &&
      product.discountedPrice < product.price &&
      (!filters.minPrice || product.price >= Number(filters.minPrice)) &&
      (!filters.maxPrice || product.price <= Number(filters.maxPrice)) &&
      (!filters.tag || product.tag === filters.tag) &&
      (!filters.author || product.author.includes(filters.author))
  );

  // مرتب‌سازی بر اساس sortOrder
  if (sortOrder === "priceAsc") {
    products.sort((a, b) => a.price - b.price);
  } else if (sortOrder === "priceDesc") {
    products.sort((a, b) => b.price - a.price);
  } 

  return products;
}
