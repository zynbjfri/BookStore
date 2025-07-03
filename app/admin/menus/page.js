"use client";
import GeneralError from "@/app/components/ui/GeneralError";
import LoadingSpinner from "@/app/components/ui/LoadingSpinner";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Table } from "react-bootstrap";
import { AiOutlineDelete, AiOutlineEdit, AiOutlinePlus } from "react-icons/ai";

const Menus = () => {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [menus, setMenus] = useState([]);
  const [hasFetchOnce, setHasFetchOnce] = useState(false);

  useEffect(() => {
    setLoading(true);
    const fetchMenus = async () => {
      try {
        const res = await fetch("/api/menus");
        const data = await res.json();
        setMenus(data);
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

  return (
    <>
      <div className="d-flex justify-content-between align-items-center m-3">
        <h4 className="my-4">مدیریت منو ها</h4>

        <Link href="menus/add" className="btn-custom-add">
          <AiOutlinePlus />
          افزودن
        </Link>
      </div>
      {error && <GeneralError error={error} />}
      {loading && !hasFetchOnce ? (
        <LoadingSpinner />
      ) : (
        <Table
          striped
          bordered
          hover
          className="bg-purple-100 text-dark custom-table"
        >
          <thead>
            <tr>
              <th>شناسه</th>
              <th className="text-center">عنوان منو</th>
              <th className="text-center align-middle">آدرس لینک</th>
              <th className="text-center align-middle">نوع لینک</th>
              <th className="text-center align-middle">ترتیب نمایش</th>
              <th className="text-center align-middle">وضعیت</th>
              <th className="text-center align-middle">منوی والد</th>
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
                <tr key={menu._id}>
                  <td>{index + 1}</td>
                  <td className="text-center align-middle">{menu.title}</td>
                  <td className="text-center align-middle">{menu.url}</td>
                  <td className="text-center align-middle">{menu.type}</td>
                  <td className="text-center align-middle">{menu.order}</td>
                  <td className="text-center align-middle">{menu.parent}</td>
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
                        onClick={() => handleDelete(menu._id)}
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
    </>
  );
};

export default Menus;
