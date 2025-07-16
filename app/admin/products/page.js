"use client";
import GeneralError from "@/app/components/ui/GeneralError";
import Header from "@/app/components/ui/Header";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import Sidebar from "@/app/components/ui/Sidebar";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Col, Container, Row, Table, Modal, Button } from "react-bootstrap";
import {
  AiOutlineDelete,
  AiOutlineEdit,
  AiOutlinePlus,
  AiOutlinePaperClip,
} from "react-icons/ai";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("/api/products");
        if (!response.ok) {
          const errorData = await response
            .json()
            .catch(() => ({ message: "مشکل در دریافت محصولات" }));
          throw new Error(errorData.message || "مشکل در دریافت محصولات");
        }
        const data = await response.json();
        data.sort((a, b) => a.name.localeCompare(b.name, "fa"));
        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const confirmDelete = (id) => {
    setProductToDelete(id);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!productToDelete) return;
    try {
      const response = await fetch(`/api/products/${productToDelete}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ message: "مشکلی در حذف پیش آمد" }));
        throw new Error(errorData.message || "مشکلی در حذف پیش آمد");
      }
      setProducts(products.filter((p) => p._id !== productToDelete));
    } catch (err) {
      setError(err.message);
    } finally {
      setShowDeleteModal(false);
      setProductToDelete(null);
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
            <div className="d-flex justify-content-between align-items-center my-4">
              <h4>مدیریت محصولات</h4>
              <Link href="/admin/products/add">
                <button className="btn-custom-add">
                  <AiOutlinePlus className="me-1" />
                  افزودن محصول
                </button>
              </Link>
            </div>

            {error && (
              <GeneralError message={error} onClear={() => setError(null)} />
            )}

            {loading ? (
              <LoadingSpinner />
            ) : products.length === 0 && !error ? (
              <p className="text-center">هیچ محصولی یافت نشد.</p>
            ) : (
              <Table striped bordered hover responsive className="align-middle custom-table">
                <thead className="custom-header">
                  <tr className="text-center">
                    <th>#</th>
                    <th>تصویر</th>
                    <th>نام</th>
                    <th>فایل</th>
                    <th>نوع فایل</th>
                    <th>دسته‌بندی</th>
                    <th>برچسب‌ها</th>
                    <th>قیمت</th>
                    <th>قیمت تخفیفی</th>
                    <th>وضعیت فروش</th>
                    <th>وضعیت</th>
                    <th>توضیحات</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product, index) => (
                    <tr key={product._id} className="text-center">
                      <td>{index + 1}</td>
                      <td>
                        <img
                          src={product.imageUrl ? `${product.imageUrl}?t=${new Date().getTime()}` : "/placeholder-image.png"}
                          alt={product.name}
                          width="50"
                          height="50"
                          style={{ objectFit: "cover" }}
                        />
                      </td>
                      <td>{product.name}</td>
                      <td>
                        {product.fileUrl ? (
                          <a href={product.fileUrl} target="_blank" rel="noopener noreferrer">
                            دانلود
                          </a>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td>{product.fileType?.toUpperCase()}</td>
                      <td>{product.category?.name || "بدون دسته‌بندی"}</td>
                      <td>
                        {product.tags?.length
                          ? product.tags
                              .map((tag) => tag.name)
                              .sort((a, b) => a.localeCompare(b, "fa"))
                              .join("، ")
                          : "-"}
                      </td>
                      <td>{product.price?.toLocaleString("fa-IR")} تومان</td>
                      <td>
                        {product.discountedPrice > 0
                          ? `${product.discountedPrice.toLocaleString("fa-IR")} تومان`
                          : "-"}
                      </td>
                      <td>
                        {product.saleStatus ? (
                          <div className="text-black rounded w-75 mx-auto d-flex justify-content-center">آماده فروش</div>
                        ) : (
                          <div className="text-danger rounded w-75 mx-auto d-flex justify-content-center">غیر قابل فروش</div>
                        )}
                      </td>
                      <td>
                        {product.isActive ? (
                          <div className="text-black rounded w-75 mx-auto d-flex justify-content-center">فعال</div>
                        ) : (
                          <div className="text-danger rounded w-75 mx-auto d-flex justify-content-center">غیرفعال</div>
                        )}
                      </td>
                      <td>{product.description?.substring(0, 30) || "-"}...</td>
                      <td>
                        <div className="action-buttons">
                          <Link href={`/admin/products/${product._id}/files`}>
                            <button className="btn-custom-file">
                              <AiOutlinePaperClip />
                            </button>
                          </Link>
                          <Link href={`/admin/products/edit/${product._id}`}>
                            <button className="btn-custom-edit">
                              <AiOutlineEdit />
                            </button>
                          </Link>
                          <button onClick={() => confirmDelete(product._id)} className="btn-custom-delete">
                            <AiOutlineDelete />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </main>
        </Col>
      </Row>

      {/* Modal حذف */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>تأیید حذف</Modal.Title>
        </Modal.Header>
        <Modal.Body>آیا از حذف این محصول مطمئن هستید؟ این عمل قابل بازگشت نیست.</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            انصراف
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            حذف
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Products;
