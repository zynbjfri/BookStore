export async function getDiscountedProducts() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/products`, {
    cache: "no-cache",
  });

  if (!res.ok) {
    throw new Error("خطا در دریافت محصولات تخفیف‌دار");
  }

  const data = await res.json();

  if (!Array.isArray(data)) {
    throw new Error("فرمت داده‌ها نامعتبر است");
  }

  // فیلتر کردن محصولاتی که قیمت تخفیفی معتبر و بزرگ‌تر از صفر دارند
  const discounted = data.filter(
    (product) =>
      product.saleStatus === true &&
      product.discountedPrice &&
      product.discountedPrice > 0 &&
      product.discountedPrice < product.price
  );

  // مرتب‌سازی بر اساس میزان تخفیف (اختلاف قیمت اصلی و تخفیفی)
  return discounted.sort(
    (a, b) => b.price - b.discountedPrice - (a.price - a.discountedPrice)
  );
}
