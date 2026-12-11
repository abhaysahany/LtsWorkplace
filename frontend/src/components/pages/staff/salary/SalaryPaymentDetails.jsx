import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { loadAllSalaries } from "../../../../services/AuthServices";
import { dateTemplate } from "../../../../config";
import MainLayout from "../../layouts/MainLayout";
import {
  FaMoneyCheckAlt,
  FaFileInvoiceDollar,
  FaCheckCircle,
  FaFileExport,
  FaSearch,
  FaUsers,
  FaClock,
  FaCoins,
  FaExclamationCircle,
  FaArrowLeft,
  FaHandHoldingUsd,
} from "react-icons/fa";

const SalaryPaymentDetails = () => {
  const [loading, setLoading] = useState(false);
  const [salaries, setSalaries] = useState([]);
  const [globalFilterValue, setGlobalFilterValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadSalaryDetails = async () => {
    setLoading(true);
    try {
      const response = await loadAllSalaries();
      if (response?.data?.status === 200) {
        setSalaries(response.data.data || []);
      } else {
        toast.error("Failed to load salary statements");
      }
    } catch (error) {
      console.error("Error loading salaries:", error);
      toast.error("Failed to load salary statements");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSalaryDetails();
  }, []);

  const formatINR = (val) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  // Filtered dataset
  const filteredSalaries = salaries.filter((s) => {
    if (statusFilter === "all") return true;
    if (statusFilter === "paid") return (s.status || "").toLowerCase() === "paid";
    if (statusFilter === "pending") return (s.status || "").toLowerCase() !== "paid";
    return true;
  });

  // Calculate statistics
  const totalSalaries = salaries.length;
  const totalDisbursed = salaries
    .filter((s) => (s.status || "").toLowerCase() === "paid")
    .reduce((acc, s) => acc + (Number(s.net_salary) || 0), 0);
  const totalHoursWorked = salaries.reduce(
    (acc, s) => acc + (Number(s.total_hours_month) || 0),
    0
  );
  const totalOvertimeHours = salaries.reduce(
    (acc, s) => acc + (Number(s.overtime_hours) || 0),
    0
  );
  const totalBonusesDistributed = salaries.reduce(
    (acc, s) => acc + (Number(s.bonuses) || 0),
    0
  );

  const exportCSV = () => {
    if (!salaries.length) return;
    let csv = "Staff Name,Month,Year,Hours Attended,Base Rate,Base Salary,OT Hours,OT Rate,OT Salary,Deductions,Bonuses,Net Salary,Status,Notes\n";
    salaries.forEach((s) => {
      csv += `"${s.staff?.name || "-"}","${s.month}","${s.year}","${s.total_hours_month || 0}","${s.hourly_rate_base || 0}","${s.base_salary || 0}","${s.overtime_hours || 0}","${s.overtime_hourly_rate || 0}","${s.overtime_salary || 0}","${s.deductions || 0}","${s.bonuses || 0}","${s.net_salary || 0}","${s.status || "-"}","${s.notes || "-"}"\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `salary_payment_details_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Salary payment details exported to CSV");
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
            background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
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

  const periodTemplate = (rowData) => {
    return (
      <span className="badge bg-light text-dark border px-2 py-1 fs-2 fw-medium">
        {rowData.month} {rowData.year}
      </span>
    );
  };

  const statusTemplate = (rowData) => {
    const status = (rowData.status || "Pending").toLowerCase();
    if (status === "paid") {
      return (
        <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 fs-2 fw-semibold d-inline-flex align-items-center gap-1">
          <FaCheckCircle className="fs-1" /> Paid
        </span>
      );
    }
    return (
      <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle px-2 py-1 fs-2 fw-semibold d-inline-flex align-items-center gap-1">
        <FaExclamationCircle className="fs-1" /> {rowData.status || "Pending"}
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
                      background: "rgba(16, 185, 129, 0.2)",
                      border: "1px solid rgba(16, 185, 129, 0.4)",
                      width: "52px",
                      height: "52px",
                    }}
                  >
                    <FaMoneyCheckAlt className="fs-5" style={{ color: "#6ee7b7" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Staff Salary Details & Payout History</h4>
                      <span className="badge bg-success text-white px-2 py-1 fs-1 rounded-pill">
                        Disbursement Ledger
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Comprehensive audit history of base earnings, overtime disbursements, bonuses, and tax/statutory deductions.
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
                  to="/staff/current-dues"
                  className="btn btn-primary btn-sm d-flex align-items-center gap-1 px-3 py-2 rounded-3 shadow-sm text-white"
                >
                  <FaFileInvoiceDollar /> View Current Dues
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
                    <span className="text-muted fs-2 fw-medium text-uppercase">Total Disbursed</span>
                    <h3 className="fw-bold text-success mt-2 mb-1">{formatINR(totalDisbursed)}</h3>
                    <span className="text-success fs-1 fw-semibold">Completed Paid Salaries</span>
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
                  borderLeft: "4px solid #3b82f6",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Total Logged Hours</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{totalHoursWorked.toLocaleString()} hrs</h3>
                    <span className="text-muted fs-1">Across all staff statements</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}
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
                  borderLeft: "4px solid #f59e0b",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Overtime Hours</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{totalOvertimeHours.toLocaleString()} hrs</h3>
                    <span className="text-warning-emphasis fs-1 fw-semibold">Extra Work Logged</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}
                  >
                    <FaCoins className="fs-5" />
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
                    <span className="text-muted fs-2 fw-medium text-uppercase">Bonuses Paid</span>
                    <h3 className="fw-bold text-primary mt-2 mb-1">{formatINR(totalBonusesDistributed)}</h3>
                    <span className="text-primary fs-1 fw-semibold">Incentives & Rewards</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(139, 92, 246, 0.1)", color: "#8b5cf6" }}
                  >
                    <FaHandHoldingUsd className="fs-5" />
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
                    All Statements ({salaries.length})
                  </button>
                  <button
                    type="button"
                    className={`btn ${statusFilter === "paid" ? "btn-success" : "btn-outline-secondary"}`}
                    onClick={() => setStatusFilter("paid")}
                  >
                    Paid Statements
                  </button>
                  <button
                    type="button"
                    className={`btn ${statusFilter === "pending" ? "btn-warning" : "btn-outline-secondary"}`}
                    onClick={() => setStatusFilter("pending")}
                  >
                    Pending Dues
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
                    placeholder="Search staff, month, year..."
                  />
                </div>
              </div>
            </div>

            <div className="card-body p-0">
              <DataTable
                value={filteredSalaries}
                loading={loading}
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 25, 50]}
                dataKey="id"
                globalFilter={globalFilterValue}
                globalFilterFields={["staff.name", "month", "year", "notes", "status"]}
                emptyMessage="No salary details found."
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
                  field="month"
                  header="Period"
                  body={periodTemplate}
                  sortable
                  style={{ minWidth: "120px" }}
                />
                <Column
                  field="total_hours_month"
                  header="Hours Attended"
                  body={(rowData) => (
                    <div>
                      <span className="fw-semibold text-dark">{rowData.total_hours_month || 0} hrs</span>
                      <small className="text-muted d-block fs-1">@ ₹{rowData.hourly_rate_base}/hr</small>
                    </div>
                  )}
                  sortable
                  style={{ minWidth: "130px" }}
                />
                <Column
                  field="base_salary"
                  header="Base Salary"
                  body={(rowData) => (
                    <span className="fw-semibold text-dark">{formatINR(rowData.base_salary)}</span>
                  )}
                  sortable
                  style={{ minWidth: "110px" }}
                />
                <Column
                  field="overtime_hours"
                  header="Overtime"
                  body={(rowData) => (
                    <div>
                      <span className="fw-semibold text-warning-emphasis">{rowData.overtime_hours || 0} hrs</span>
                      <small className="text-muted d-block fs-1">@ ₹{rowData.overtime_hourly_rate}/hr</small>
                    </div>
                  )}
                  sortable
                  style={{ minWidth: "120px" }}
                />
                <Column
                  field="overtime_salary"
                  header="OT Pay"
                  body={(rowData) => (
                    <span className="text-warning-emphasis fw-semibold">{formatINR(rowData.overtime_salary)}</span>
                  )}
                  sortable
                  style={{ minWidth: "110px" }}
                />
                <Column
                  field="deductions"
                  header="Deductions"
                  body={(rowData) => (
                    <span className="text-danger fw-semibold">
                      {Number(rowData.deductions) > 0 ? `-${formatINR(rowData.deductions)}` : "₹0"}
                    </span>
                  )}
                  sortable
                  style={{ minWidth: "110px" }}
                />
                <Column
                  field="bonuses"
                  header="Bonuses"
                  body={(rowData) => (
                    <span className="text-success fw-semibold">
                      {Number(rowData.bonuses) > 0 ? `+${formatINR(rowData.bonuses)}` : "₹0"}
                    </span>
                  )}
                  sortable
                  style={{ minWidth: "110px" }}
                />
                <Column
                  field="net_salary"
                  header="Net Payout"
                  body={(rowData) => (
                    <span className="fw-bold text-success fs-3">{formatINR(rowData.net_salary)}</span>
                  )}
                  sortable
                  style={{ minWidth: "130px" }}
                />
                <Column
                  field="status"
                  header="Status"
                  body={statusTemplate}
                  sortable
                  style={{ minWidth: "110px", textAlign: "center" }}
                />
              </DataTable>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default SalaryPaymentDetails;
