"use client";
import GeneralError from "@/app/components/ui/GeneralError";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Modal, Table } from "react-bootstrap";
import { AiOutlineDelete, AiOutlineEdit, AiOutlinePlus } from "react-icons/ai";
import * as FaIcons from "react-icons/fa";

const Menus = () => {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [menus, setMenus] = useState([]);
  const [hasFetchOnce, setHasFetchOnce] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState(null);

  useEffect(() => {
    const fetchMenus = async () => {
      try {
        const res = await fetch("/api/menus");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setMenus(data);
            setError("");
          } else {
            setError("داده‌های دریافتی نامعتبر است.");
          }
        } else {
          setError("در دریافت اطلاعات مشکلی رخ داد.");
        }
      } catch (err) {
        console.error("خطا در گرفتن منوها", err);
        setError("در دریافت اطلاعات مشکلی رخ داد.");
      } finally {
        setLoading(false);
        setHasFetchOnce(true);
      }
    };
    fetchMenus();
  }, []);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess("");
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [success]);

  const handleDelete = async (id) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/menus/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSuccess("منو با موفقیت حذف شد");
        setError("");
        setMenus((prev) => prev.filter((menu) => menu._id !== id));
      } else {
        const data = await res.json();
        setError(data?.error || "خطایی در حذف منو پیش آمد");
      }
    } catch (err) {
      setError("مشکلی در حذف منو پیش آمد");
      setSuccess("");
    }
  };
  const handleShowModal = (menu) => {
    setSelectedMenu(menu);
    setShowDeleteModal(true);
  };

  const handleCloseModal = () => {
    setSelectedMenu(null);
    setShowDeleteModal(false);
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center m-3">
        <h4 className="my-4">مدیریت منو ها</h4>

        <Link href="menus/add" className="btn-custom-add">
          <AiOutlinePlus />
          افزودن
        </Link>
      </div>
      {success && <div className="alert alert-success">{success}</div>}
      {error && <GeneralError error={error} />}
      {loading && !hasFetchOnce ? (
        <LoadingSpinner />
      ) : (
        <Table
          striped
          bordered
          hover
          responsive
          className="align-middle custom-table"
        >
          <thead className="custom-header">
            <tr className="text-center">
              <th>شناسه</th>
              <th className="text-center">آیکون</th>
              <th className="text-center">عنوان منو</th>
              <th className="text-center align-middle">آدرس لینک</th>
              <th className="text-center align-middle">نوع لینک</th>
              <th className="text-center align-middle">ترتیب نمایش</th>
              <th className="text-center align-middle">منوی والد</th>
              <th className="text-center align-middle">وضعیت</th>
              <th className="text-center align-middle">عملیات</th>
            </tr>
          </thead>

          <tbody>
            {hasFetchOnce && menus.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center text-muted py-4">
                  هیچ منویی وجود ندارد.
                </td>
              </tr>
            ) : (
              menus.map((menu, index) => (
                <tr key={menu._id} className="text-center">
                  <td>{index + 1}</td>
                  <td className="text-center align-middle">
                    {(() => {
                      const Icon = FaIcons[menu.icon];
                      return Icon ? <Icon size={20} /> : <span>—</span>;
                    })()}
                  </td>

                  <td className="text-center align-middle">{menu.title}</td>
                  <td className="text-center align-middle">{menu.url}</td>
                  <td className="text-center align-middle">
                    {menu.type === "internal"
                      ? "داخلی"
                      : menu.type === "external"
                      ? "خارجی"
                      : "داینامیک"}
                  </td>
                  <td className="text-center align-middle">{menu.order}</td>
                  <td className="text-center align-middle">
                    {menu.parent?.title || "-"}
                  </td>
                  <td>
                    {menu.isActive ? (
                      <div className="text-black rounded w-75 d-flex justify-content-center align-items-center mx-auto">
                        فعال
                      </div>
                    ) : (
                      <div className="text-danger rounded w-75 d-flex justify-content-center align-items-center mx-auto">
                        غیرفعال
                      </div>
                    )}
                  </td>
                  <td className="text-center align-middle">
                    <div className="btn-group-inline text-center">
                      <Link
                        href={`/admin/menus/edit/${menu._id}`}
                        className="btn-custom-edit"
                      >
                        <AiOutlineEdit />
                        ویرایش
                      </Link>
                      <button
                        onClick={() => handleShowModal(menu)}
                        className="btn-custom-delete"
                      >
                        <AiOutlineDelete />
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      )}
      <Modal show={showDeleteModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>تأیید حذف</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedMenu && (
            <p>
              آیا مطمئن هستید که می‌خواهید منوی
              <strong className="text-danger"> {selectedMenu.title} </strong>
              را حذف کنید؟
            </p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            لغو
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              await handleDelete(selectedMenu._id);
              handleCloseModal();
            }}
          >
            حذف
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Menus;
