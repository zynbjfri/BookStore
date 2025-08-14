export async function getProducts() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/products`);
  if (!res.ok) throw new Error("خطا در دریافت محصولات");
  const products = await res.json();
  return products.filter((product) => product.saleStatus === true);
}
export async function getAudioBooks() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/products`);
  if (!res.ok) throw new Error("خطا در دریافت محصولات");
  const products = await res.json();
  return products.filter((product) => product.saleStatus === true);
}
