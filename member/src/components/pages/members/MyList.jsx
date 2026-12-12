import React, { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { confirmDialog } from "primereact/confirmdialog";
import { FaEye, FaSearch, FaSyncAlt, FaTrashAlt, FaWhatsapp } from "react-icons/fa";
import toast from "react-hot-toast";
import { deleteMember, getMyMembers } from "../../../services/AuthServices";

const dash = (v) => (v === null || v === undefined || v === "" ? "-" : v);

const cleanPhone = (phone) => String(phone || "").replace(/[^\d]/g, "");

const MyList = () => {
  const [members, setMembers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);

  const fetchMyMembers = async () => {
    try {
      setLoading(true);
      const res = await getMyMembers({
        page: Math.floor(first / rows) + 1,
        per_page: rows,
        search: query,
      });
      setMembers(res.data?.data || []);
      setTotal(res.data?.total || 0);
    } catch (error) {
      toast.error(
        error.response?.status === 401
          ? "Session expired, please login again"
          : "Failed to load your list"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyMembers();
    // eslint-disable-next-line
  }, [first, rows, query]);

  const onSearch = (e) => {
    e.preventDefault();
    setFirst(0);
    setQuery(search.trim());
  };

  const handleDelete = (row) => {
    confirmDialog({
      message: `Are you sure you want to permanently delete "${row.name || `Member #${row.id}`}"?`,
      header: "Delete Member",
      icon: "pi pi-exclamation-triangle",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          const res = await deleteMember(row.id);
          toast.success(res.data?.message || "Member deleted successfully");
          fetchMyMembers();
        } catch (error) {
          toast.error(error.response?.data?.message || "Failed to delete member");
        }
      },
    });
  };

  const getWhatsAppUrl = (row) => {
    const phone = cleanPhone(row.mobile);
    const text = encodeURIComponent(
      `Hello ${row.name || ""}`
    );
    return phone
      ? `https://wa.me/${phone}?text=${text}`
      : `https://wa.me/?text=${text}`;
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-body d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div>
                <h4 className="mb-0 fw-bold">My List</h4>
                <p className="text-muted mb-0">
                  Members added by you: {total}
                </p>
              </div>
              <form className="d-flex gap-2" onSubmit={onSearch}>
                <div className="input-group" style={{ maxWidth: 320 }}>
                  <span className="input-group-text bg-light border-0">
                    <FaSearch />
                  </span>
                  <input
                    type="text"
                    className="form-control bg-light border-0"
                    placeholder="Name, email, mobile, company..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  Search
                </button>
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={fetchMyMembers}
                  title="Refresh"
                >
                  <FaSyncAlt className={loading ? "fa-spin" : ""} />
                </button>
              </form>
            </div>
          </div>

          <div className="card shadow-sm border-0">
            <div className="card-body">
              <DataTable
                value={members}
                lazy
                loading={loading}
                paginator
                first={first}
                rows={rows}
                totalRecords={total}
                onPage={(e) => {
                  setFirst(e.first);
                  setRows(e.rows);
                }}
                rowsPerPageOptions={[10, 25, 50, 100]}
                emptyMessage="You have not added any members to your list yet"
                stripedRows
                scrollable
              >
                <Column
                  header="#"
                  body={(_, opt) => first + opt.rowIndex + 1}
                  style={{ width: "70px" }}
                />
                <Column field="name" header="Name" body={(r) => dash(r.name)} />
                <Column
                  field="mobile"
                  header="Mobile"
                  body={(r) => dash(r.mobile)}
                />
                <Column
                  field="email"
                  header="Email"
                  body={(r) => dash(r.email)}
                />
                <Column
                  field="Company_name"
                  header="Company"
                  body={(r) => dash(r.Company_name)}
                />
                <Column field="city" header="City" body={(r) => dash(r.city)} />
                <Column
                  field="state"
                  header="State"
                  body={(r) => dash(r.state)}
                />
                <Column
                  header="Action"
                  style={{ width: "200px" }}
                  body={(row) => (
                    <div className="d-flex align-items-center gap-2">
                      {row.mobile && (
                        <a
                          href={getWhatsAppUrl(row)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-sm btn-success rounded-pill px-3 d-inline-flex align-items-center gap-1"
                          title="Share on WhatsApp"
                        >
                          <FaWhatsapp /> WhatsApp
                        </a>
                      )}
                      <Link
                        to={`/members/member-details/${row.id}`}
                        className="btn btn-sm btn-outline-primary rounded-circle p-2 d-inline-flex"
                        title="View Details"
                      >
                        <FaEye />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-circle p-2 d-inline-flex"
                        title="Delete Member Permanently"
                        onClick={() => handleDelete(row)}
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                  )}
                />
              </DataTable>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default MyList;
