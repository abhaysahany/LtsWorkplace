import React, { useEffect, useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { getAllLeaves } from "../../../../services/AuthServices";
import EditLeave from "./EditLeave";
import toast from "react-hot-toast";
import {
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaListAlt,
  FaCalendarAlt,
  FaSearch,
  FaRegEdit,
  FaUser,
  FaInfoCircle,
  FaUmbrellaBeach,
  FaHeartbeat,
  FaPlane,
  FaCoffee,
} from "react-icons/fa";

const LeaveRequestTable = () => {
  const [loading, setLoading] = useState(false);
  const [leaves, setLeaves] = useState([]);
  const [leaveData, setLeaveData] = useState(null);
  const [show, setShow] = useState(false);
  const [globalFilterValue, setGlobalFilterValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const handleClose = () => setShow(false);
  const handleShow = (rowData) => {
    setLeaveData(rowData);
    setShow(true);
  };

  const loadleaveData = async () => {
    try {
      setLoading(true);
      const response = await getAllLeaves();
      if (response?.data?.status === 200) {
        setLeaves(response.data.leaves || []);
      }
    } catch (error) {
      console.error("Error loading leaves:", error);
      toast.error("Failed to load leave requests");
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
    if (statusFilter === "pending") return (l.status || "").toLowerCase() === "pending";
    if (statusFilter === "approved") return (l.status || "").toLowerCase() === "approved";
    if (statusFilter === "rejected") return (l.status || "").toLowerCase() === "rejected";
    return true;
  });

  // Calculate statistics
  const pendingCount = leaves.filter((l) => (l.status || "").toLowerCase() === "pending").length;
  const approvedCount = leaves.filter((l) => (l.status || "").toLowerCase() === "approved").length;
  const rejectedCount = leaves.filter((l) => (l.status || "").toLowerCase() === "rejected").length;
  const totalDaysRequested = leaves.reduce((acc, l) => acc + (Number(l.number_of_days) || 0), 0);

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
    const s = (status || "Pending").toLowerCase();
    if (s === "approved") {
      return (
        <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 fs-2 fw-semibold d-inline-flex align-items-center gap-1">
          <FaCheckCircle className="fs-1" /> Approved
        </span>
      );
    }
    if (s === "rejected") {
      return (
        <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 fs-2 fw-semibold d-inline-flex align-items-center gap-1">
          <FaTimesCircle className="fs-1" /> Rejected
        </span>
      );
    }
    return (
      <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle px-2 py-1 fs-2 fw-semibold d-inline-flex align-items-center gap-1">
        <FaClock className="fs-1" /> Pending Review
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
            background: "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)",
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

  const actionTemplate = (rowData) => {
    return (
      <button
        onClick={() => handleShow(rowData)}
        className="btn btn-sm btn-primary d-inline-flex align-items-center gap-1 px-3 py-1 rounded-2 shadow-sm"
        style={{ fontSize: "13px" }}
      >
        <FaRegEdit /> Review & Action
      </button>
    );
  };

  return (
    <>
      {/* KPI Analytics Ribbon */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-lg-3">
          <div
            className="card border-0 shadow-sm rounded-4 h-100 p-3"
            style={{
              background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
              borderLeft: "4px solid #f59e0b",
            }}
          >
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted fs-2 fw-medium text-uppercase">Pending Requests</span>
                <h3 className="fw-bold text-warning-emphasis mt-2 mb-1">{pendingCount}</h3>
                <span className="text-warning-emphasis fs-1 fw-semibold">Action Required</span>
              </div>
              <div
                className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                style={{ background: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}
              >
                <FaClock className="fs-5" />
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
                <span className="text-muted fs-2 fw-medium text-uppercase">Approved Leaves</span>
                <h3 className="fw-bold text-success mt-2 mb-1">{approvedCount}</h3>
                <span className="text-success fs-1 fw-semibold">Confirmed Time-Off</span>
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
                <span className="text-muted fs-2 fw-medium text-uppercase">Rejected Requests</span>
                <h3 className="fw-bold text-danger mt-2 mb-1">{rejectedCount}</h3>
                <span className="text-danger fs-1 fw-semibold">Declined Applications</span>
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
                <span className="text-muted fs-2 fw-medium text-uppercase">Total Days Off</span>
                <h3 className="fw-bold text-dark mt-2 mb-1">{totalDaysRequested} Days</h3>
                <span className="text-muted fs-1">Across all requests</span>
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

      {/* Main DataTable Card */}
      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-header bg-white border-0 py-3 px-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-2">
            <div className="btn-group btn-group-sm" role="group">
              <button
                type="button"
                className={`btn ${statusFilter === "all" ? "btn-dark" : "btn-outline-secondary"}`}
                onClick={() => setStatusFilter("all")}
              >
                All ({leaves.length})
              </button>
              <button
                type="button"
                className={`btn ${statusFilter === "pending" ? "btn-warning" : "btn-outline-secondary"}`}
                onClick={() => setStatusFilter("pending")}
              >
                Pending ({pendingCount})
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
                placeholder="Search staff, leave type, reason..."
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
            globalFilterFields={["staff.name", "leave_type", "reason", "status"]}
            emptyMessage="No leave requests found."
            className="p-datatable-sm"
            responsiveLayout="scroll"
            tableStyle={{ minWidth: "60rem" }}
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
              header="Reason & Details"
              body={(rowData) => (
                <div className="text-dark fs-2" style={{ maxWidth: "240px", whiteSpace: "normal" }}>
                  {rowData.reason || "No reason specified"}
                </div>
              )}
              style={{ minWidth: "200px" }}
            />
            <Column
              field="status"
              header="Status"
              body={(rowData) => getStatusBadge(rowData.status)}
              sortable
              style={{ minWidth: "130px", textAlign: "center" }}
            />
            <Column
              header="Action"
              body={actionTemplate}
              style={{ width: "160px", textAlign: "center" }}
            />
          </DataTable>
        </div>
      </div>

      <EditLeave
        show={show}
        setShow={setShow}
        handleClose={handleClose}
        leaveData={leaveData}
        leaves={leaves}
        setLeaves={setLeaves}
      />
    </>
  );
};

export default LeaveRequestTable;
