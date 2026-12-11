import React, { useEffect, useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { getLoginDetails } from "../../../../services/AuthServices";
import { dateTemplate } from "../../../../config";
import {
  FaRegEdit,
  FaFingerprint,
  FaUserClock,
  FaDesktop,
  FaNetworkWired,
  FaSignInAlt,
  FaSignOutAlt,
  FaHourglassHalf,
  FaCheckCircle,
  FaFileExport,
  FaSearch,
  FaCalendarCheck,
} from "react-icons/fa";
import EditLogin from "./EditLogin";

const LoginDetails = () => {
  const [loading, setLoading] = useState(false);
  const [logins, setLogins] = useState([]);
  const [logData, setLogData] = useState(null);
  const [show, setShow] = useState(false);
  const [globalFilterValue, setGlobalFilterValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const handleClose = () => setShow(false);
  const handleShow = (rowData) => {
    setShow(true);
    setLogData(rowData);
  };

  const loadLoginDetails = async () => {
    setLoading(true);
    try {
      const response = await getLoginDetails();
      if (response?.data?.status === 200) {
        setLogins(response.data.logins || []);
      } else {
        toast.error("Failed to load login details");
      }
    } catch (error) {
      console.error("Error loading login details:", error);
      toast.error("Failed to load login details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLoginDetails();
  }, []);

  // Filtered logins
  const filteredLogins = logins.filter((l) => {
    if (statusFilter === "all") return true;
    if (statusFilter === "open") return (l.status || "").toLowerCase() === "open";
    if (statusFilter === "closed") return (l.status || "").toLowerCase() === "closed";
    return true;
  });

  // Calculate statistics
  const totalSessions = logins.length;
  const activeSessions = logins.filter((l) => (l.status || "").toLowerCase() === "open").length;
  const closedSessions = logins.filter((l) => (l.status || "").toLowerCase() === "closed").length;
  const totalHours = logins.reduce((acc, l) => acc + (Number(l.working_hours) || 0), 0);
  const avgHoursPerSession = totalSessions ? (totalHours / totalSessions).toFixed(1) : 0;

  const exportCSV = () => {
    if (!logins.length) return;
    let csv = "Staff Name,Date,Device,IP Address,Login Time,Logout Time,Hours Worked,Minutes Worked,Status\n";
    logins.forEach((l) => {
      csv += `"${l.staff?.name || "-"}","${l.log_date || "-"}","${l.device_info || "-"}","${l.ip_address || "-"}","${l.login_time || "-"}","${l.logout_time || "-"}","${l.working_hours || 0}","${l.working_minutes || 0}","${l.status || "-"}"\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `staff_login_sessions_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Login sessions exported to CSV");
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
            background: "linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)",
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

  const dateTemplateFormat = (rowData) => {
    return (
      <span className="text-dark fw-medium fs-2">
        {dateTemplate(rowData, "log_date") || rowData.log_date || "-"}
      </span>
    );
  };

  const durationTemplate = (rowData) => {
    const h = Number(rowData.working_hours) || 0;
    const m = Number(rowData.working_minutes) || 0;
    if (h === 0 && m === 0 && (rowData.status || "").toLowerCase() === "open") {
      return (
        <span className="badge bg-info-subtle text-info border border-info-subtle px-2 py-1 fs-2 fw-semibold">
          In Progress...
        </span>
      );
    }
    return (
      <span className="badge bg-light text-dark border px-2 py-1 fs-2 fw-bold">
        {h}h {m}m
      </span>
    );
  };

  const statusTemplate = (rowData) => {
    const status = (rowData.status || "Closed").toLowerCase();
    if (status === "open") {
      return (
        <span className="badge bg-success text-white px-2 py-1 fs-2 fw-semibold shadow-sm d-inline-flex align-items-center gap-1 animate-pulse">
          <span className="spinner-grow spinner-grow-sm" style={{ width: "8px", height: "8px" }}></span>
          Clocked In (Active)
        </span>
      );
    }
    return (
      <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle px-2 py-1 fs-2 fw-semibold d-inline-flex align-items-center gap-1">
        <FaCheckCircle className="fs-1" /> Closed
      </span>
    );
  };

  const actionTemplate = (rowData) => {
    return (
      <button
        className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1 px-2 py-1 rounded-2 shadow-sm"
        style={{ fontSize: "13px" }}
        onClick={() => handleShow(rowData)}
      >
        <FaRegEdit />
        <span>Adjust</span>
      </button>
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
                      background: "rgba(14, 165, 233, 0.2)",
                      border: "1px solid rgba(14, 165, 233, 0.4)",
                      width: "52px",
                      height: "52px",
                    }}
                  >
                    <FaFingerprint className="fs-5" style={{ color: "#7dd3fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Staff Login Audit & Session Logs</h4>
                      <span className="badge bg-info text-white px-2 py-1 fs-1 rounded-pill">
                        Access Security
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Real-time monitor of active staff clock-ins, device identifiers, session timestamps, and audit adjustments.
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
                  to="/staff/attendance"
                  className="btn btn-primary btn-sm d-flex align-items-center gap-1 px-3 py-2 rounded-3 shadow-sm text-white"
                >
                  <FaCalendarCheck /> Attendance Matrix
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
                  borderLeft: "4px solid #10b981",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Currently Active</span>
                    <h3 className="fw-bold text-success mt-2 mb-1">{activeSessions}</h3>
                    <span className="text-success fs-1 fw-semibold">Open Clocked-in Sessions</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}
                  >
                    <FaUserClock className="fs-5" />
                  </div>
                </div>
              </div>
            </div>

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
                    <span className="text-muted fs-2 fw-medium text-uppercase">Total Sessions</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{totalSessions}</h3>
                    <span className="text-muted fs-1">Historical log entries</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}
                  >
                    <FaFingerprint className="fs-5" />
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
                    <span className="text-muted fs-2 fw-medium text-uppercase">Closed Sessions</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{closedSessions}</h3>
                    <span className="text-muted fs-1">Completed shifts</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(139, 92, 246, 0.1)", color: "#8b5cf6" }}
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
                  borderLeft: "4px solid #f59e0b",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Avg Shift Duration</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{avgHoursPerSession} hrs</h3>
                    <span className="text-warning-emphasis fs-1 fw-semibold">Across completed logs</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}
                  >
                    <FaHourglassHalf className="fs-5" />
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
                    All Logs ({logins.length})
                  </button>
                  <button
                    type="button"
                    className={`btn ${statusFilter === "open" ? "btn-success" : "btn-outline-secondary"}`}
                    onClick={() => setStatusFilter("open")}
                  >
                    Clocked In ({activeSessions})
                  </button>
                  <button
                    type="button"
                    className={`btn ${statusFilter === "closed" ? "btn-secondary" : "btn-outline-secondary"}`}
                    onClick={() => setStatusFilter("closed")}
                  >
                    Closed ({closedSessions})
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
                    placeholder="Search staff, IP, device..."
                  />
                </div>
              </div>
            </div>

            <div className="card-body p-0">
              <DataTable
                value={filteredLogins}
                loading={loading}
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 25, 50]}
                dataKey="id"
                globalFilter={globalFilterValue}
                globalFilterFields={["staff.name", "device_info", "ip_address", "log_date", "status"]}
                emptyMessage="No login session records found."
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
                  field="log_date"
                  header="Date"
                  body={dateTemplateFormat}
                  sortable
                  style={{ minWidth: "120px" }}
                />
                <Column
                  field="staff.name"
                  header="Staff Member"
                  body={staffNameTemplate}
                  sortable
                  style={{ minWidth: "200px" }}
                />
                <Column
                  field="login_time"
                  header="Clock In"
                  body={(rowData) => (
                    <div className="d-flex align-items-center gap-1 text-success fs-2 fw-medium">
                      <FaSignInAlt />
                      <span>{rowData.login_time || "-"}</span>
                    </div>
                  )}
                  sortable
                  style={{ minWidth: "130px" }}
                />
                <Column
                  field="logout_time"
                  header="Clock Out"
                  body={(rowData) => (
                    <div className="d-flex align-items-center gap-1 text-muted fs-2 fw-medium">
                      <FaSignOutAlt className="text-danger opacity-75" />
                      <span>{rowData.logout_time || "--"}</span>
                    </div>
                  )}
                  sortable
                  style={{ minWidth: "130px" }}
                />
                <Column
                  field="working_hours"
                  header="Duration"
                  body={durationTemplate}
                  sortable
                  style={{ minWidth: "120px", textAlign: "center" }}
                />
                <Column
                  field="device_info"
                  header="Device & Network"
                  body={(rowData) => (
                    <div>
                      <div className="d-flex align-items-center gap-1 fs-2 text-dark">
                        <FaDesktop className="text-muted" />
                        <span>{rowData.device_info || "Desktop Browser"}</span>
                      </div>
                      <small className="text-muted fs-1 d-flex align-items-center gap-1">
                        <FaNetworkWired /> {rowData.ip_address || "127.0.0.1"}
                      </small>
                    </div>
                  )}
                  sortable
                  style={{ minWidth: "180px" }}
                />
                <Column
                  field="status"
                  header="Session Status"
                  body={statusTemplate}
                  sortable
                  style={{ minWidth: "150px", textAlign: "center" }}
                />
                <Column
                  header="Actions"
                  body={actionTemplate}
                  style={{ width: "110px", textAlign: "center" }}
                />
              </DataTable>
            </div>
          </div>
        </div>
      </div>

      <EditLogin
        show={show}
        handleClose={handleClose}
        logData={logData}
        logins={logins}
        setLogins={setLogins}
      />
    </MainLayout>
  );
};

export default LoginDetails;
