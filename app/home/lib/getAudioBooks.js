export const getAudioBooks = async (filters = {}, sortOrder = "asc") => {
  const res = await fetch("/api/products"); // یا مسیر مناسب
  if (!res.ok) throw new Error("خطا در دریافت محصولات");
  let products = await res.json();

  let filtered = products.filter((book) => {
    if (!book.saleStatus) return false;
    if (book.fileType !== "mp3" && book.fileType !== "wav") return false;
    if (filters.minPrice && book.price < Number(filters.minPrice)) return false;
    if (filters.maxPrice && book.price > Number(filters.maxPrice)) return false;
    if (filters.tag && book.tag !== filters.tag) return false;
    if (filters.author && (!book.author || !book.author.includes(filters.author)))
      return false;

    return true;
  });

  // مرتب‌سازی
  switch (sortOrder) {
    case "priceAsc":
      filtered.sort((a, b) => a.price - b.price);
      break;
    case "priceDesc":
      filtered.sort((a, b) => b.price - a.price);
      break;
    case "discount":
      filtered = filtered
        .filter(
          (p) =>
            p.discountedPrice &&
            Number(p.discountedPrice) > 0 &&
            Number(p.discountedPrice) < p.price
        )
        .sort((a, b) => {
          const discountA = (a.price - a.discountedPrice) / a.price;
          const discountB = (b.price - b.discountedPrice) / b.price;
          return discountB - discountA; // بیشترین تخفیف اول
        });
      break;
    default:
      break;
  }

  return filtered; // ← اینجا حتما filtered را برگردانید
};
