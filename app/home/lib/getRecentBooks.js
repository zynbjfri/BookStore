export async function getRecentBooks() {
  try {
    const [productsRes, categoriesRes] = await Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/products`, {
        cache: "no-cache",
      }),
      fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/categories`),
    ]);

    if (!productsRes.ok) throw new Error("خطا در دریافت کتاب‌ها");
    if (!categoriesRes.ok) throw new Error("خطا در دریافت دسته‌ها");

    const [products, categories] = await Promise.all([
      productsRes.json(),
      categoriesRes.json(),
    ]);

    if (!Array.isArray(products))
      throw new Error("فرمت داده‌های کتاب‌ها نامعتبر است");
    if (!Array.isArray(categories))
      throw new Error("فرمت داده‌های دسته‌ها نامعتبر است");
    const audioCategory = categories.find(
      (cat) => cat.name.trim() === "صوتی" || cat.name.trim() === "کتاب صوتی"
    );

    return products.filter((book) => {
      const categoryId =
        typeof book.category === "object" ? book.category?._id : book.category;
      if (!audioCategory) {
        return book.saleStatus === true;
      }
      return (
        book.saleStatus === true &&
        String(categoryId) !== String(audioCategory._id)
      );
    });
  } catch (error) {
    console.error(error);
    return [];
  }
}
