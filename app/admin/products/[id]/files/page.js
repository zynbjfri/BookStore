"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Container, Row, Col, Table, Button } from "react-bootstrap";
import Header from "@/app/components/ui/Header";
import Sidebar from "@/app/components/ui/Sidebar";
import Link from "next/link";
import {
  AiOutlinePlus,
  AiOutlineDelete,
  AiOutlineEdit,
} from "react-icons/ai";

const ProductFiles = () => {
  const { id } = useParams();
  const [files, setFiles] = useState([]);
  const [product, setProduct] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // دریافت اطلاعات محصول
  const fetchProduct = async () => {
    try {
      const res = await fetch(`/api/products/${id}`);
      if (!res.ok) throw new Error("خطا در دریافت محصول");
      const data = await res.json();
      setProduct(data);
    } catch (err) {
      setError("خطا در دریافت اطلاعات محصول");
    }
  };

  // دریافت لیست فایل‌ها
  const fetchFiles = async () => {
    try {
      const res = await fetch(`/api/products/${id}/files`);
      if (!res.ok) throw new Error("خطا در دریافت فایل‌ها");
      const data = await res.json();
      setFiles(data);
    } catch (err) {
      setError("خطا در دریافت فایل‌ها");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
    fetchFiles();
  }, [id]);

  // آپلود فایل جدید
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`/api/products/${id}/files`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("خطا در آپلود فایل");

      setFile(null);
      fetchFiles();
    } catch (err) {
      setError(err.message);
    }
  };

  // حذف فایل
  const handleDelete = async (fileId) => {
    if (!confirm("آیا از حذف فایل مطمئن هستید؟")) return;

    try {
      const res = await fetch(`/api/products/${id}/files/${fileId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("حذف ناموفق بود");

      setFiles(files.filter((f) => f._id !== fileId));
    } catch (err) {
      setError("خطا در حذف فایل");
    }
  };

  // تنظیم یک فایل به عنوان فایل اصلی
  const setAsMainFile = async (fileUrl) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileUrl }),
      });

      if (!res.ok) throw new Error("خطا در تغییر فایل اصلی");

      fetchProduct();
    } catch (err) {
      setError("خطا در تنظیم فایل اصلی");
    }
  };

  return (
    <Container fluid>
      <Row className="vh-100">
        <Col md={3} className="p-0">
          <Sidebar />
        </Col>
        <Col md={9}>
          <Header />
          <main className="p-4">
            <h4>مدیریت فایل‌های محصول</h4>
            {product && (
              <p className="text-muted mb-4">
                محصول: <strong>{product.name}</strong>
              </p>
            )}

            {/* فرم افزودن فایل جدید */}
            <form
              onSubmit={handleUpload}
              className="mb-4 d-flex gap-2 align-items-center"
            >
              <input
                type="file"
                onChange={(e) => setFile(e.target.files[0])}
                className="form-control"
              />
              <button type="submit" className="btn-custom-add">
                <AiOutlinePlus />
                افزودن
              </button>
            </form>

            {/* پیام خطا یا لیست فایل‌ها */}
            {error && <p className="text-danger">{error}</p>}
            {loading ? (
              <p>در حال بارگذاری...</p>
            ) : (
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>لینک فایل</th>
                    <th>نوع فایل</th>
                    <th>تنظیمات</th>
                  </tr>
                </thead>
                <tbody>
                  {/* نمایش فایل اصلی محصول */}
                  {product?.fileUrl && (
                    <tr>
                      <td>0</td>
                      <td>
                        <a
                          href={product.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {product.fileUrl}
                        </a>
                      </td>
                      <td>
                        {product.fileUrl.split(".").pop()?.toLowerCase()}
                      </td>
                      <td>
                        <span className="text-muted">فایل اصلی</span>
                      </td>
                    </tr>
                  )}

                  {/* نمایش فایل‌های ضمیمه */}
                  {files.map((f, index) => {
                    const extension =
                      f.fileUrl?.split(".").pop()?.toLowerCase() || "نامشخص";

                    const isMain = product?.fileUrl === f.fileUrl;

                    return (
                      <tr key={f._id}>
                        <td>{index + 1}</td>
                        <td>
                          <a
                            href={f.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {f.fileUrl}
                          </a>
                        </td>
                        <td>{extension}</td>
                        <td>
                          {isMain ? (
                            <span className="text-success">فایل اصلی</span>
                          ) : (
                            <>
                              <Button
                                variant="success"
                                size="sm"
                                className="me-2"
                                onClick={() => setAsMainFile(f.fileUrl)}
                              >
                                تنظیم به عنوان فایل اصلی
                              </Button>
                              <Button
                                variant="warning"
                                size="sm"
                                className="me-2"
                                onClick={() =>
                                  alert("ویرایش هنوز پیاده‌سازی نشده است")
                                }
                              >
                                <AiOutlineEdit /> ویرایش
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleDelete(f._id)}
                              >
                                <AiOutlineDelete /> حذف
                              </Button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            )}

            {/* دکمه بازگشت */}
            <div className="mt-4 text-start">
              <Link href="/admin/products" className="btn-custom-add">
                بازگشت به لیست محصولات
              </Link>
            </div>
          </main>
        </Col>
      </Row>
    </Container>
  );
};

export default ProductFiles;
