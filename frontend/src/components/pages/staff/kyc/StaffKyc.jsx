import React, { useEffect, useState, useMemo } from "react";
import MainLayout from "../../layouts/MainLayout";
import { Link } from "react-router-dom";
import {
  getAllStaffKyc,
  updateStaffKYC,
} from "../../../../services/AuthServices";
import { apiUrl } from "../../../../config";
import {
  FaShieldAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaSearch,
  FaEye,
  FaUniversity,
  FaIdCard,
  FaCopy,
  FaThList,
  FaThLarge,
  FaArrowLeft,
  FaCheck,
  FaTimes,
  FaExternalLinkAlt,
  FaFileCsv,
  FaUserCheck,
  FaUserTimes,
  FaInfoCircle,
} from "react-icons/fa";
import toast from "react-hot-toast";

const StaffKyc = () => {
  const [staffKycs, setStaffKycs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [bankFilter, setBankFilter] = useState("all");
  const [viewMode, setViewMode] = useState("table"); // 'table' | 'grid'
  const [selectedKyc, setSelectedKyc] = useState(null); // For Quick Inspect Modal
  const [processingId, setProcessingId] = useState(null);

  const apiBase = apiUrl.replace(/\/api\/?$/, "");

  const getImageUrl = (fileName) => {
    if (!fileName) return null;
    if (fileName.startsWith("http")) return fileName;
    return `${apiBase}/uploads/staff/${fileName}`;
  };

  const fetchStaffKycs = async () => {
    try {
      setLoading(true);
      const response = await getAllStaffKyc();
      if (response.data && response.data.data) {
        setStaffKycs(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching staff KYCs:", error);
      toast.error("Failed to load staff KYC records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaffKycs();
  }, []);

  // Copy to clipboard helper
  const copyToClipboard = (text, label) => {
    if (!text || text === "-") return;
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  // Fast Quick Approve / Reject handler
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      setProcessingId(id);
      const response = await updateStaffKYC({ kyc_status: newStatus }, id);
      if (response.data && response.data.status === 200) {
        toast.success(`KYC status updated to ${newStatus}`);
        setStaffKycs((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, status: newStatus } : item
          )
        );
        if (selectedKyc && selectedKyc.id === id) {
          setSelectedKyc((prev) => ({ ...prev, status: newStatus }));
        }
      } else {
        toast.error("Failed to update KYC status");
      }
    } catch (error) {
      console.error("Error updating KYC:", error);
      toast.error("Error updating status");
    } finally {
      setProcessingId(null);
    }
  };

  // KPI Calculations
  const stats = useMemo(() => {
    const total = staffKycs.length;
    const approved = staffKycs.filter(
      (k) => (k.status || "").toLowerCase() === "approved"
    ).length;
    const pending = staffKycs.filter(
      (k) =>
        (k.status || "").toLowerCase() === "pending" ||
        (k.status || "").toLowerCase() === "inactive" ||
        !k.status
    ).length;
    const rejected = staffKycs.filter(
      (k) => (k.status || "").toLowerCase() === "rejected"
    ).length;
    const approvalRate = total > 0 ? Math.round((approved / total) * 100) : 0;
    return { total, approved, pending, rejected, approvalRate };
  }, [staffKycs]);

  // Unique Banks list for filter
  const uniqueBanks = useMemo(() => {
    const banks = new Set();
    staffKycs.forEach((k) => {
      if (k.bank_name && k.bank_name.trim()) banks.add(k.bank_name.trim());
    });
    return Array.from(banks);
  }, [staffKycs]);

  // Filtered KYC records
  const filteredKycs = useMemo(() => {
    return staffKycs.filter((item) => {
      const staffName = item.staff?.name?.toLowerCase() || "";
      const email = item.staff?.email?.toLowerCase() || "";
      const mobile = item.staff?.mobile || "";
      const aadhar = item.aadhar_number || "";
      const pan = item.pan_number?.toLowerCase() || "";
      const bank = item.bank_name?.toLowerCase() || "";
      const account = item.bank_account || "";
      const upi = item.upi_id?.toLowerCase() || "";
      const status = (item.status || "pending").toLowerCase();

      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        staffName.includes(searchLower) ||
        email.includes(searchLower) ||
        mobile.includes(searchLower) ||
        aadhar.includes(searchLower) ||
        pan.includes(searchLower) ||
        bank.includes(searchLower) ||
        account.includes(searchLower) ||
        upi.includes(searchLower);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "approved" && status === "approved") ||
        (statusFilter === "pending" && (status === "pending" || status === "inactive")) ||
        (statusFilter === "rejected" && status === "rejected");

      const matchesBank =
        bankFilter === "all" ||
        (item.bank_name && item.bank_name.trim().toLowerCase() === bankFilter.toLowerCase());

      return matchesSearch && matchesStatus && matchesBank;
    });
  }, [staffKycs, searchTerm, statusFilter, bankFilter]);

  const exportToCSV = () => {
    if (!filteredKycs.length) {
      toast.error("No KYC records to export");
      return;
    }
    const headers = [
      "Staff Name",
      "Email",
      "Mobile",
      "Aadhar Number",
      "PAN Number",
      "Bank Name",
      "Account Holder Name",
      "Account Number",
      "IFSC Code",
      "UPI ID",
      "KYC Status",
    ];
    const rows = filteredKycs.map((item) => [
      `"${item.staff?.name || "N/A"}"`,
      `"${item.staff?.email || "N/A"}"`,
      `"${item.staff?.mobile || "N/A"}"`,
      `"${item.aadhar_number || "N/A"}"`,
      `"${item.pan_number || "N/A"}"`,
      `"${item.bank_name || "N/A"}"`,
      `"${item.account_holder_name || "N/A"}"`,
      `"${item.bank_account || "N/A"}"`,
      `"${item.ifsc_code || "N/A"}"`,
      `"${item.upi_id || "N/A"}"`,
      `"${item.status || "Pending"}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Staff_KYC_Compliance_Report_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("KYC Compliance Report exported successfully!");
  };

  const getStatusBadge = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "approved" || s === "completed" || s === "active") {
      return (
        <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 rounded-pill d-inline-flex align-items-center gap-1">
          <FaCheckCircle className="fs-1" /> Approved
        </span>
      );
    }
    if (s === "rejected" || s === "cancelled") {
      return (
        <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 rounded-pill d-inline-flex align-items-center gap-1">
          <FaTimesCircle className="fs-1" /> Rejected
        </span>
      );
    }
    return (
      <span className="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1 rounded-pill d-inline-flex align-items-center gap-1">
        <FaClock className="fs-1" /> Pending Review
      </span>
    );
  };

  const getInitials = (name) => {
    if (!name) return "ST";
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Executive Command Header */}
          <div
            className="card py-3 px-4 mb-4 border-0 shadow-sm rounded-4"
            style={{
              background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)",
              color: "#fff",
            }}
          >
            <div className="row align-items-center">
              <div className="col-12 col-md-8">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 p-3 d-flex align-items-center justify-content-center"
                    style={{
                      background: "rgba(99, 102, 241, 0.2)",
                      border: "1px solid rgba(99, 102, 241, 0.4)",
                      width: "54px",
                      height: "54px",
                    }}
                  >
                    <FaShieldAlt className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">
                        Staff KYC & Compliance Center
                      </h4>
                      <span className="badge bg-primary px-2 py-1 fs-1 rounded-pill">
                        ERP Regulatory
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Identity validation, tax document verification & direct banking ledgers
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/staff/staff-details"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaArrowLeft className="fs-1" /> Staff Directory
                  </Link>
                  <Link
                    to="/staff/permissions"
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaShieldAlt className="fs-1 text-primary" /> Permissions
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* KPI Metrics Dashboard Ribbon */}
          <div className="row g-3 mb-4">
            {/* Total Records */}
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">
                      Total KYC Ledger
                    </span>
                    <h3 className="fw-bold text-dark mb-0 mt-1">{stats.total}</h3>
                    <span className="text-muted fs-1">All registered submissions</span>
                  </div>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-primary-subtle text-primary"
                    style={{ width: "48px", height: "48px", fontSize: "20px" }}
                  >
                    <FaIdCard />
                  </div>
                </div>
              </div>
            </div>

            {/* Approved / Verified */}
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">
                      Verified & Approved
                    </span>
                    <h3 className="fw-bold text-success mb-0 mt-1">
                      {stats.approved}
                    </h3>
                    <span className="text-success fs-1 fw-semibold">
                      {stats.approvalRate}% compliance rate
                    </span>
                  </div>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-success-subtle text-success"
                    style={{ width: "48px", height: "48px", fontSize: "20px" }}
                  >
                    <FaUserCheck />
                  </div>
                </div>
              </div>
            </div>

            {/* Pending Verification */}
            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: stats.pending > 0 ? "#fffbeb" : "#fff",
                  border: stats.pending > 0 ? "1px solid #fde68a" : "none",
                }}
              >
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">
                      Pending Review
                    </span>
                    <h3 className="fw-bold text-warning mb-0 mt-1">{stats.pending}</h3>
                    <span className="text-muted fs-1">Requires admin audit</span>
                  </div>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-warning-subtle text-warning"
                    style={{ width: "48px", height: "48px", fontSize: "20px" }}
                  >
                    <FaClock />
                  </div>
                </div>
              </div>
            </div>

            {/* Rejected Submissions */}
            <div className="col-12 col-sm-6 col-xl-3">
              <div className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted fs-2 text-uppercase fw-semibold">
                      Rejected / Incomplete
                    </span>
                    <h3 className="fw-bold text-danger mb-0 mt-1">
                      {stats.rejected}
                    </h3>
                    <span className="text-danger fs-1">Resubmission flagged</span>
                  </div>
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-danger-subtle text-danger"
                    style={{ width: "48px", height: "48px", fontSize: "20px" }}
                  >
                    <FaUserTimes />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ERP Control Toolbar */}
          <div className="card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-body p-3">
              <div className="row g-3 align-items-center">
                {/* Status Tabs */}
                <div className="col-12 col-lg-5">
                  <div className="btn-group p-1 bg-light rounded-pill w-100">
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold ${
                        statusFilter === "all"
                          ? "btn-primary shadow-sm"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => setStatusFilter("all")}
                    >
                      All ({stats.total})
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold ${
                        statusFilter === "pending"
                          ? "btn-warning text-dark shadow-sm"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => setStatusFilter("pending")}
                    >
                      Pending ({stats.pending})
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold ${
                        statusFilter === "approved"
                          ? "btn-success shadow-sm"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => setStatusFilter("approved")}
                    >
                      Approved ({stats.approved})
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill fw-semibold ${
                        statusFilter === "rejected"
                          ? "btn-danger shadow-sm"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => setStatusFilter("rejected")}
                    >
                      Rejected ({stats.rejected})
                    </button>
                  </div>
                </div>

                {/* Search Bar */}
                <div className="col-12 col-md-6 col-lg-3">
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <FaSearch />
                    </span>
                    <input
                      type="text"
                      className="form-control bg-light border-start-0 ps-0"
                      placeholder="Search name, PAN, Aadhar, Bank..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                {/* Bank Filter */}
                <div className="col-12 col-md-3 col-lg-2">
                  <select
                    className="form-select bg-light border"
                    value={bankFilter}
                    onChange={(e) => setBankFilter(e.target.value)}
                  >
                    <option value="all">All Banks</option>
                    {uniqueBanks.map((b, i) => (
                      <option key={i} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                {/* View Switcher & CSV Export */}
                <div className="col-12 col-md-3 col-lg-2 text-md-end d-flex align-items-center justify-content-md-end gap-2">
                  <div className="btn-group bg-light p-1 rounded-pill">
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill ${
                        viewMode === "table"
                          ? "btn-white shadow-sm fw-bold text-primary"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => setViewMode("table")}
                      title="Table View"
                    >
                      <FaThList />
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill ${
                        viewMode === "grid"
                          ? "btn-white shadow-sm fw-bold text-primary"
                          : "btn-light text-muted"
                      }`}
                      onClick={() => setViewMode("grid")}
                      title="Card Grid View"
                    >
                      <FaThLarge />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={exportToCSV}
                    className="btn btn-outline-secondary btn-sm rounded-pill d-flex align-items-center gap-1 px-3"
                    title="Export to CSV"
                  >
                    <FaFileCsv className="text-success" /> CSV
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          {loading ? (
            <div className="card border-0 shadow-sm rounded-4 py-5 text-center bg-white">
              <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
              <p className="text-muted mb-0">Loading KYC records...</p>
            </div>
          ) : filteredKycs.length === 0 ? (
            <div className="card border-0 shadow-sm rounded-4 py-5 text-center bg-white">
              <div
                className="rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center bg-light text-muted"
                style={{ width: "64px", height: "64px", fontSize: "24px" }}
              >
                <FaShieldAlt />
              </div>
              <h5 className="fw-bold text-dark">No KYC Records Found</h5>
              <p className="text-muted fs-2 mb-3">
                No submissions matched your search or status criteria.
              </p>
              <div>
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("all");
                    setBankFilter("all");
                  }}
                  className="btn btn-sm btn-outline-primary rounded-pill px-4"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          ) : viewMode === "table" ? (
            /* Table View */
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="ps-4 text-uppercase fs-1 fw-bold text-muted">
                        Staff Member
                      </th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">
                        Aadhar Number
                      </th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">
                        PAN Number
                      </th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">
                        Bank Details
                      </th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">
                        UPI ID
                      </th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">
                        KYC Status
                      </th>
                      <th className="pe-4 text-end text-uppercase fs-1 fw-bold text-muted">
                        Actions & Audit
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredKycs.map((item) => {
                      const staffName = item.staff?.name || "Unassigned Staff";
                      const staffEmail = item.staff?.email || "No Email";
                      const staffDept = item.staff?.department || "General";

                      return (
                        <tr key={item.id}>
                          {/* Staff Info */}
                          <td className="ps-4">
                            <div className="d-flex align-items-center gap-3">
                              <div
                                className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold shadow-sm"
                                style={{
                                  width: "40px",
                                  height: "40px",
                                  fontSize: "14px",
                                  backgroundColor: "#4f46e5",
                                }}
                              >
                                {getInitials(staffName)}
                              </div>
                              <div>
                                <h6 className="fw-bold text-dark mb-0">
                                  {staffName}
                                </h6>
                                <div className="d-flex align-items-center gap-2 mt-1">
                                  <span className="text-muted fs-1">
                                    {staffEmail}
                                  </span>
                                  <span className="badge bg-light text-secondary border fs-1">
                                    {staffDept}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Aadhar */}
                          <td>
                            {item.aadhar_number ? (
                              <div className="d-flex align-items-center gap-1">
                                <span className="font-monospace fw-semibold text-dark">
                                  {item.aadhar_number}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    copyToClipboard(item.aadhar_number, "Aadhar Number")
                                  }
                                  className="btn btn-sm btn-link p-0 text-muted"
                                  title="Copy Aadhar"
                                >
                                  <FaCopy className="fs-1" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-muted fs-2">Not Provided</span>
                            )}
                          </td>

                          {/* PAN */}
                          <td>
                            {item.pan_number ? (
                              <div className="d-flex align-items-center gap-1">
                                <span className="badge bg-light text-dark border font-monospace px-2 py-1">
                                  {item.pan_number.toUpperCase()}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    copyToClipboard(item.pan_number, "PAN Number")
                                  }
                                  className="btn btn-sm btn-link p-0 text-muted"
                                  title="Copy PAN"
                                >
                                  <FaCopy className="fs-1" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-muted fs-2">Not Provided</span>
                            )}
                          </td>

                          {/* Bank Details */}
                          <td>
                            {item.bank_name ? (
                              <div>
                                <div className="d-flex align-items-center gap-1 text-dark fw-semibold">
                                  <FaUniversity className="text-primary fs-1" />
                                  <span>{item.bank_name}</span>
                                </div>
                                <div className="text-muted fs-1 mt-1">
                                  A/C: {item.bank_account || "-"} | IFSC:{" "}
                                  {item.ifsc_code || "-"}
                                </div>
                              </div>
                            ) : (
                              <span className="text-muted fs-2">No Bank Record</span>
                            )}
                          </td>

                          {/* UPI ID */}
                          <td>
                            {item.upi_id ? (
                              <span className="badge bg-light text-primary border font-monospace px-2 py-1">
                                {item.upi_id}
                              </span>
                            ) : (
                              <span className="text-muted fs-2">-</span>
                            )}
                          </td>

                          {/* Status */}
                          <td>{getStatusBadge(item.status)}</td>

                          {/* Action Controls */}
                          <td className="pe-4 text-end">
                            <div className="d-inline-flex align-items-center gap-2">
                              {/* Quick Inspect Button */}
                              <button
                                type="button"
                                onClick={() => setSelectedKyc(item)}
                                className="btn btn-sm btn-outline-primary rounded-pill px-3 d-flex align-items-center gap-1 shadow-sm"
                              >
                                <FaEye /> Quick Audit
                              </button>

                              {/* Full Detailed Page Link */}
                              <Link
                                to={`/staff/kyc-detailed/${item.id}`}
                                className="btn btn-sm btn-light border rounded-pill px-2"
                                title="Full Dossier View"
                              >
                                <FaExternalLinkAlt className="fs-1 text-muted" />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Card Grid View */
            <div className="row g-3 mb-4">
              {filteredKycs.map((item) => {
                const staffName = item.staff?.name || "Unassigned Staff";
                const staffEmail = item.staff?.email || "No Email";
                const staffDept = item.staff?.department || "General";

                return (
                  <div key={item.id} className="col-12 col-md-6 col-xl-4">
                    <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden bg-white">
                      <div className="card-body p-4">
                        <div className="d-flex align-items-start justify-content-between mb-3">
                          <div className="d-flex align-items-center gap-3">
                            <div
                              className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold shadow-sm"
                              style={{
                                width: "48px",
                                height: "48px",
                                fontSize: "16px",
                                backgroundColor: "#4f46e5",
                              }}
                            >
                              {getInitials(staffName)}
                            </div>
                            <div>
                              <h6 className="fw-bold text-dark mb-0">
                                {staffName}
                              </h6>
                              <p className="text-muted fs-2 mb-1">{staffEmail}</p>
                              <span className="badge bg-light text-secondary border">
                                {staffDept}
                              </span>
                            </div>
                          </div>
                          <div>{getStatusBadge(item.status)}</div>
                        </div>

                        <div className="p-3 bg-light rounded-3 mb-3">
                          <div className="d-flex justify-content-between mb-2">
                            <span className="text-muted fs-2">Aadhar:</span>
                            <span className="fw-semibold text-dark font-monospace fs-2">
                              {item.aadhar_number || "-"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between mb-2">
                            <span className="text-muted fs-2">PAN:</span>
                            <span className="badge bg-white text-dark border font-monospace">
                              {item.pan_number ? item.pan_number.toUpperCase() : "-"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between">
                            <span className="text-muted fs-2">Bank:</span>
                            <span className="fw-semibold text-dark fs-2">
                              {item.bank_name || "-"}
                            </span>
                          </div>
                        </div>

                        <div className="d-flex align-items-center justify-content-between gap-2 pt-2 border-top">
                          <button
                            type="button"
                            onClick={() => setSelectedKyc(item)}
                            className="btn btn-sm btn-outline-primary rounded-pill w-100 d-flex align-items-center justify-content-center gap-1"
                          >
                            <FaEye /> Quick Audit
                          </button>
                          <Link
                            to={`/staff/kyc-detailed/${item.id}`}
                            className="btn btn-sm btn-light border rounded-pill px-3"
                            title="Full Dossier"
                          >
                            <FaExternalLinkAlt className="fs-1 text-muted" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Inspect & Verification Modal */}
          {selectedKyc && (
            <div
              className="modal fade show d-block"
              style={{ backgroundColor: "rgba(15, 23, 42, 0.75)", zIndex: 1055 }}
              tabIndex="-1"
            >
              <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                  {/* Modal Header */}
                  <div
                    className="modal-header py-3 px-4 text-white border-0"
                    style={{
                      background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
                    }}
                  >
                    <div className="d-flex align-items-center gap-3">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold"
                        style={{
                          width: "44px",
                          height: "44px",
                          backgroundColor: "#4f46e5",
                        }}
                      >
                        {getInitials(selectedKyc.staff?.name)}
                      </div>
                      <div>
                        <h5 className="modal-title fw-bold text-white mb-0">
                          {selectedKyc.staff?.name || "Staff Member"} — KYC Audit
                        </h5>
                        <small className="text-light opacity-75">
                          {selectedKyc.staff?.email} | Department:{" "}
                          {selectedKyc.staff?.department || "N/A"}
                        </small>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-close btn-close-white"
                      onClick={() => setSelectedKyc(null)}
                    ></button>
                  </div>

                  {/* Modal Body */}
                  <div className="modal-body p-4 bg-light">
                    {/* Status Ribbon & Quick Action Bar */}
                    <div className="card border-0 shadow-sm rounded-3 p-3 bg-white mb-4">
                      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                        <div className="d-flex align-items-center gap-2">
                          <span className="text-muted fs-2">Current Verification State:</span>
                          {getStatusBadge(selectedKyc.status)}
                        </div>

                        <div className="d-flex align-items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(selectedKyc.id, "Approved")}
                            disabled={processingId === selectedKyc.id}
                            className="btn btn-sm btn-success rounded-pill px-3 d-flex align-items-center gap-1 shadow-sm"
                          >
                            <FaCheck /> Fast-Approve KYC
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(selectedKyc.id, "Rejected")}
                            disabled={processingId === selectedKyc.id}
                            className="btn btn-sm btn-danger rounded-pill px-3 d-flex align-items-center gap-1 shadow-sm"
                          >
                            <FaTimes /> Flag / Reject
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="row g-3">
                      {/* Identity Numbers */}
                      <div className="col-12 col-md-6">
                        <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
                          <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                            <FaIdCard className="text-primary" /> Regulatory Documents
                          </h6>
                          <div className="d-flex justify-content-between py-2 border-bottom">
                            <span className="text-muted fs-2">Aadhar Number</span>
                            <span className="fw-bold font-monospace text-dark">
                              {selectedKyc.aadhar_number || "Not on file"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between py-2">
                            <span className="text-muted fs-2">PAN Number</span>
                            <span className="badge bg-light text-dark border font-monospace">
                              {selectedKyc.pan_number
                                ? selectedKyc.pan_number.toUpperCase()
                                : "Not on file"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Banking & Settlement */}
                      <div className="col-12 col-md-6">
                        <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
                          <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                            <FaUniversity className="text-primary" /> Banking & Payout Ledger
                          </h6>
                          <div className="d-flex justify-content-between py-1 border-bottom">
                            <span className="text-muted fs-2">Bank Name</span>
                            <span className="fw-semibold text-dark">
                              {selectedKyc.bank_name || "-"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom">
                            <span className="text-muted fs-2">Account Holder</span>
                            <span className="text-dark">
                              {selectedKyc.account_holder_name || "-"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom">
                            <span className="text-muted fs-2">Account No</span>
                            <span className="font-monospace text-dark">
                              {selectedKyc.bank_account || "-"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between py-1 border-bottom">
                            <span className="text-muted fs-2">IFSC Code</span>
                            <span className="font-monospace text-dark">
                              {selectedKyc.ifsc_code || "-"}
                            </span>
                          </div>
                          <div className="d-flex justify-content-between py-1">
                            <span className="text-muted fs-2">UPI ID</span>
                            <span className="badge bg-light text-primary border font-monospace">
                              {selectedKyc.upi_id || "-"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Attached Document Previews */}
                      <div className="col-12">
                        <div className="card border-0 shadow-sm rounded-3 p-3 bg-white">
                          <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                            <FaEye className="text-primary" /> Uploaded Document Assets
                          </h6>
                          <div className="row g-3">
                            {/* Aadhar Front */}
                            <div className="col-12 col-md-4 text-center">
                              <span className="text-muted fs-2 d-block mb-2 fw-semibold">
                                Aadhar Front Card
                              </span>
                              {selectedKyc.aadhar_front_image ? (
                                <a
                                  href={getImageUrl(selectedKyc.aadhar_front_image)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="d-block border rounded-3 p-1 bg-light text-decoration-none"
                                >
                                  <img
                                    src={getImageUrl(selectedKyc.aadhar_front_image)}
                                    alt="Aadhar Front"
                                    className="img-fluid rounded-2"
                                    style={{ maxHeight: "140px", objectFit: "contain" }}
                                  />
                                  <span className="d-block text-primary fs-1 mt-1">
                                    🔍 Click to Enlarge
                                  </span>
                                </a>
                              ) : (
                                <div className="border rounded-3 p-4 bg-light text-muted fs-2">
                                  No Front Image
                                </div>
                              )}
                            </div>

                            {/* Aadhar Back */}
                            <div className="col-12 col-md-4 text-center">
                              <span className="text-muted fs-2 d-block mb-2 fw-semibold">
                                Aadhar Back Card
                              </span>
                              {selectedKyc.aadhar_back_image ? (
                                <a
                                  href={getImageUrl(selectedKyc.aadhar_back_image)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="d-block border rounded-3 p-1 bg-light text-decoration-none"
                                >
                                  <img
                                    src={getImageUrl(selectedKyc.aadhar_back_image)}
                                    alt="Aadhar Back"
                                    className="img-fluid rounded-2"
                                    style={{ maxHeight: "140px", objectFit: "contain" }}
                                  />
                                  <span className="d-block text-primary fs-1 mt-1">
                                    🔍 Click to Enlarge
                                  </span>
                                </a>
                              ) : (
                                <div className="border rounded-3 p-4 bg-light text-muted fs-2">
                                  No Back Image
                                </div>
                              )}
                            </div>

                            {/* PAN Image */}
                            <div className="col-12 col-md-4 text-center">
                              <span className="text-muted fs-2 d-block mb-2 fw-semibold">
                                PAN Card Copy
                              </span>
                              {selectedKyc.pan_image ? (
                                <a
                                  href={getImageUrl(selectedKyc.pan_image)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="d-block border rounded-3 p-1 bg-light text-decoration-none"
                                >
                                  <img
                                    src={getImageUrl(selectedKyc.pan_image)}
                                    alt="PAN Document"
                                    className="img-fluid rounded-2"
                                    style={{ maxHeight: "140px", objectFit: "contain" }}
                                  />
                                  <span className="d-block text-primary fs-1 mt-1">
                                    🔍 Click to Enlarge
                                  </span>
                                </a>
                              ) : (
                                <div className="border rounded-3 p-4 bg-light text-muted fs-2">
                                  No PAN Image
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="modal-footer bg-white py-3 px-4 border-top d-flex justify-content-between">
                    <Link
                      to={`/staff/kyc-detailed/${selectedKyc.id}`}
                      className="btn btn-outline-primary btn-sm rounded-pill px-3 d-flex align-items-center gap-1"
                    >
                      <FaExternalLinkAlt /> Open Full KYC Workspace
                    </Link>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm rounded-pill px-4"
                      onClick={() => setSelectedKyc(null)}
                    >
                      Close Window
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default StaffKyc;
