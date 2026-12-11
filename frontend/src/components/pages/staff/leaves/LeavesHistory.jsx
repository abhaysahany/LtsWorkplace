import React, { useEffect, useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import { Link } from "react-router-dom";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { getCompletedLeaves } from "../../../../services/AuthServices";
import { dateTemplate } from "../../../../config";
import toast from "react-hot-toast";
import {
  FaHistory,
  FaCheckCircle,
  FaTimesCircle,
  FaCalendarAlt,
  FaFileExport,
  FaSearch,
  FaUserCheck,
  FaUmbrellaBeach,
  FaHeartbeat,
  FaPlane,
  FaCoffee,
  FaPlus,
} from "react-icons/fa";

const LeavesHistory = () => {
  const [loading, setLoading] = useState(false);
  const [leaves, setLeaves] = useState([]);
  const [globalFilterValue, setGlobalFilterValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadleaveData = async () => {
    try {
      setLoading(true);
      const response = await getCompletedLeaves();
      if (response?.data?.status === 200) {
        setLeaves(response.data.leaves || []);
      }
    } catch (error) {
      console.error("Error loading leaves history:", error);
      toast.error("Failed to load leaves history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadleaveData();
  }, []);

  // Filtered leaves
  const filteredLeaves = leaves.filter((l) => {
    if (statusFilter === "all") return true;
    if (statusFilter === "approved") return (l.status || "").toLowerCase() === "approved";
    if (statusFilter === "rejected") return (l.status || "").toLowerCase() === "rejected";
    return true;
  });

  // Calculate statistics
  const totalCompleted = leaves.length;
  const approvedCount = leaves.filter((l) => (l.status || "").toLowerCase() === "approved").length;
  const rejectedCount = leaves.filter((l) => (l.status || "").toLowerCase() === "rejected").length;
  const approvalRate = totalCompleted ? Math.round((approvedCount / totalCompleted) * 100) : 0;
  const totalDaysTaken = leaves
    .filter((l) => (l.status || "").toLowerCase() === "approved")
    .reduce((acc, l) => acc + (Number(l.number_of_days) || 0), 0);

  const exportCSV = () => {
    if (!leaves.length) return;
    let csv = "Staff Name,Leave Type,Start Date,End Date,Days,Reason,Status,Approved By,Approval Date\n";
    leaves.forEach((l) => {
      csv += `"${l.staff?.name || "-"}","${l.leave_type || "-"}","${l.start_date || "-"}","${l.end_date || "-"}","${l.number_of_days || 0}","${l.reason || "-"}","${l.status || "-"}","${l.approvedBy || "-"}","${l.approvalDate || "-"}"\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `staff_leaves_history_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Leaves history exported to CSV");
  };

  const getLeaveTypeBadge = (leaveType) => {
    const type = (leaveType || "").toLowerCase();
    if (type.includes("sick")) {
      return (
        <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 fs-2 fw-semibold d-inline-flex align-items-center gap-1">
          <FaHeartbeat className="fs-1" /> {leaveType}
        </span>
      );
    }
    if (type.includes("vacation") || type.includes("casual")) {
      return (
        <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 fs-2 fw-semibold d-inline-flex align-items-center gap-1">
          <FaPlane className="fs-1" /> {leaveType}
        </span>
      );
    }
    if (type.includes("maternity") || type.includes("paternity")) {
      return (
        <span className="badge bg-purple-subtle text-purple border border-purple-subtle px-2 py-1 fs-2 fw-semibold d-inline-flex align-items-center gap-1" style={{ backgroundColor: "#f3e8ff", color: "#7e22ce" }}>
          <FaCoffee className="fs-1" /> {leaveType}
        </span>
      );
    }
    return (
      <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle px-2 py-1 fs-2 fw-semibold d-inline-flex align-items-center gap-1">
        <FaUmbrellaBeach className="fs-1" /> {leaveType || "Personal"}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "approved") {
      return (
        <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 fs-2 fw-semibold d-inline-flex align-items-center gap-1">
          <FaCheckCircle className="fs-1" /> Approved
        </span>
      );
    }
    return (
      <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 fs-2 fw-semibold d-inline-flex align-items-center gap-1">
        <FaTimesCircle className="fs-1" /> Rejected
      </span>
    );
  };

  const staffNameTemplate = (rowData) => {
    const name = rowData.staff?.name || "Staff Member";
    const initials = name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();

    return (
      <div className="d-flex align-items-center gap-2">
        <div
          className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold shadow-sm"
          style={{
            width: "34px",
            height: "34px",
            fontSize: "12px",
            background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
            flexShrink: 0,
          }}
        >
          {initials}
        </div>
        <div>
          <div className="fw-semibold text-dark fs-3">{name}</div>
          <small className="text-muted fs-1">{rowData.staff?.email || "Staff ID: " + (rowData.staff_id || rowData.id)}</small>
        </div>
      </div>
    );
  };

  const dateRangeTemplate = (rowData) => {
    const start = rowData.start_date ? new Date(rowData.start_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-";
    const end = rowData.end_date ? new Date(rowData.end_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-";

    return (
      <div className="d-flex flex-column gap-1 fs-2">
        <div className="text-dark fw-medium">
          <span className="text-muted">From:</span> {start}
        </div>
        <div className="text-dark fw-medium">
          <span className="text-muted">To:</span> {end}
        </div>
      </div>
    );
  };

  const durationTemplate = (rowData) => {
    const days = Number(rowData.number_of_days) || 1;
    return (
      <span className={`badge ${days > 3 ? "bg-danger-subtle text-danger" : "bg-primary-subtle text-primary"} border px-2 py-1 fs-2 fw-bold`}>
        {days} {days === 1 ? "Day" : "Days"}
      </span>
    );
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Executive Header Banner */}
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
                      width: "52px",
                      height: "52px",
                    }}
                  >
                    <FaHistory className="fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Staff Leaves Historical Ledger</h4>
                      <span className="badge bg-primary text-white px-2 py-1 fs-1 rounded-pill">
                        Archive ERP
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Historical archive of all resolved, approved, and rejected employee leave records with timestamp audits.
                    </p>
                  </div>
                </div>
              </div>
              <div className="col-12 col-md-4 mt-3 mt-md-0 d-flex justify-content-md-end gap-2">
                <button
                  onClick={exportCSV}
                  className="btn btn-outline-light btn-sm d-flex align-items-center gap-1 px-3 py-2 rounded-3 shadow-sm"
                >
                  <FaFileExport /> Export CSV
                </button>
                <Link
                  to="/staff/new-leave-request"
                  className="btn btn-primary btn-sm d-flex align-items-center gap-1 px-3 py-2 rounded-3 shadow-sm text-white"
                >
                  <FaPlus /> Active Requests
                </Link>
              </div>
            </div>
          </div>

          {/* KPI Analytics Ribbon */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-lg-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
                  borderLeft: "4px solid #3b82f6",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Total Archived</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{totalCompleted}</h3>
                    <span className="text-muted fs-1">Past leave records</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}
                  >
                    <FaHistory className="fs-5" />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
                  borderLeft: "4px solid #10b981",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Approved Ratio</span>
                    <h3 className="fw-bold text-success mt-2 mb-1">{approvalRate}%</h3>
                    <span className="text-success fs-1 fw-semibold">{approvedCount} approved leaves</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}
                  >
                    <FaCheckCircle className="fs-5" />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
                  borderLeft: "4px solid #ef4444",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Rejected Leaves</span>
                    <h3 className="fw-bold text-danger mt-2 mb-1">{rejectedCount}</h3>
                    <span className="text-danger fs-1 fw-semibold">Declined requests</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(239, 68, 68, 0.1)", color: "#ef4444" }}
                  >
                    <FaTimesCircle className="fs-5" />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
                  borderLeft: "4px solid #8b5cf6",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Approved Days</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{totalDaysTaken} Days</h3>
                    <span className="text-muted fs-1">Cumulative time-off granted</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(139, 92, 246, 0.1)", color: "#8b5cf6" }}
                  >
                    <FaCalendarAlt className="fs-5" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* DataTable Card */}
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-header bg-white border-0 py-3 px-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-2">
                <div className="btn-group btn-group-sm" role="group">
                  <button
                    type="button"
                    className={`btn ${statusFilter === "all" ? "btn-dark" : "btn-outline-secondary"}`}
                    onClick={() => setStatusFilter("all")}
                  >
                    All History ({leaves.length})
                  </button>
                  <button
                    type="button"
                    className={`btn ${statusFilter === "approved" ? "btn-success" : "btn-outline-secondary"}`}
                    onClick={() => setStatusFilter("approved")}
                  >
                    Approved ({approvedCount})
                  </button>
                  <button
                    type="button"
                    className={`btn ${statusFilter === "rejected" ? "btn-danger" : "btn-outline-secondary"}`}
                    onClick={() => setStatusFilter("rejected")}
                  >
                    Rejected ({rejectedCount})
                  </button>
                </div>
              </div>

              <div className="d-flex align-items-center gap-2">
                <div className="input-group input-group-sm" style={{ width: "260px" }}>
                  <span className="input-group-text bg-light border-end-0">
                    <FaSearch className="text-muted" />
                  </span>
                  <input
                    type="search"
                    value={globalFilterValue}
                    onChange={(e) => setGlobalFilterValue(e.target.value)}
                    className="form-control bg-light border-start-0"
                    placeholder="Search staff, leave type, remarks..."
                  />
                </div>
              </div>
            </div>

            <div className="card-body p-0">
              <DataTable
                value={filteredLeaves}
                loading={loading}
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 25, 50]}
                dataKey="id"
                globalFilter={globalFilterValue}
                globalFilterFields={["staff.name", "leave_type", "reason", "status", "approvedBy"]}
                emptyMessage="No historical leave records found."
                className="p-datatable-sm"
                responsiveLayout="scroll"
                tableStyle={{ minWidth: "65rem" }}
              >
                <Column
                  header="#"
                  body={(rowData, { rowIndex }) => (
                    <span className="text-muted fw-semibold">{rowIndex + 1}</span>
                  )}
                  style={{ width: "50px", textAlign: "center" }}
                />
                <Column
                  field="staff.name"
                  header="Staff Member"
                  body={staffNameTemplate}
                  sortable
                  style={{ minWidth: "200px" }}
                />
                <Column
                  field="leave_type"
                  header="Leave Type"
                  body={(rowData) => getLeaveTypeBadge(rowData.leave_type)}
                  sortable
                  style={{ minWidth: "150px" }}
                />
                <Column
                  field="start_date"
                  header="Date Schedule"
                  body={dateRangeTemplate}
                  sortable
                  style={{ minWidth: "160px" }}
                />
                <Column
                  field="number_of_days"
                  header="Duration"
                  body={durationTemplate}
                  sortable
                  style={{ minWidth: "100px", textAlign: "center" }}
                />
                <Column
                  field="reason"
                  header="Reason & Remarks"
                  body={(rowData) => (
                    <div className="text-dark fs-2" style={{ maxWidth: "220px", whiteSpace: "normal" }}>
                      {rowData.reason || "-"}
                    </div>
                  )}
                  style={{ minWidth: "180px" }}
                />
                <Column
                  field="status"
                  header="Decision"
                  body={(rowData) => getStatusBadge(rowData.status)}
                  sortable
                  style={{ minWidth: "120px", textAlign: "center" }}
                />
                <Column
                  field="approvalDate"
                  header="Resolved On"
                  body={(rowData) => (
                    <span className="text-muted fs-2">
                      {rowData.approvalDate ? dateTemplate(rowData, "approvalDate") : "-"}
                    </span>
                  )}
                  sortable
                  style={{ minWidth: "120px" }}
                />
              </DataTable>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default LeavesHistory;
