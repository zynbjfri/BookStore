const getProductsByAuthor = async (author, filters = {}) => {
  const res = await fetch(`/api/products/byAuthor?q=${encodeURIComponent(author)}`);
  if (!res.ok) throw new Error("خطا در دریافت محصولات");

  let products = await res.json();
  if (!Array.isArray(products)) return [];

  return products.filter((p) => {
    // فقط محصولات فعال
    if (!p.saleStatus) return false;

    // فیلتر قیمت
    if (filters.minPrice && p.price < Number(filters.minPrice)) return false;
    if (filters.maxPrice && p.price > Number(filters.maxPrice)) return false;

    // فیلتر دسته‌بندی/تگ
    if (filters.tag) {
      const tagMatch = p.tags?.some(
        (t) => t === filters.tag || t._id === filters.tag
      );
      if (!tagMatch) return false;
    }

    // فیلتر نویسنده
    if (filters.author) {
      if (Array.isArray(p.author)) {
        if (!p.author.some((a) => a.includes(filters.author))) return false;
      } else {
        if (!p.author?.includes(filters.author)) return false;
      }
    }

    return true;
  });
};
