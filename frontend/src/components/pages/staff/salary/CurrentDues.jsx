import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { loadAllSalaries } from "../../../../services/AuthServices";
import { dateTemplate } from "../../../../config";
import MainLayout from "../../layouts/MainLayout";
import {
  FaMoneyBillWave,
  FaFileInvoiceDollar,
  FaHandHoldingUsd,
  FaHourglassHalf,
  FaUserCheck,
  FaFileExport,
  FaSearch,
  FaCoins,
  FaArrowRight,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";

const CurrentDues = () => {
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
        toast.error("Failed to load salaries");
      }
    } catch (error) {
      console.error("Error loading salaries:", error);
      toast.error("Failed to load salaries");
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

  // Filter salaries by status tab
  const filteredSalaries = salaries.filter((s) => {
    if (statusFilter === "all") return true;
    if (statusFilter === "pending") return (s.status || "").toLowerCase() === "pending" || (s.status || "").toLowerCase() === "unpaid";
    if (statusFilter === "paid") return (s.status || "").toLowerCase() === "paid";
    return true;
  });

  // Calculate statistics
  const totalSalariesCount = salaries.length;
  const totalNetPayroll = salaries.reduce(
    (acc, s) => acc + (Number(s.net_salary) || 0),
    0
  );
  const totalPendingDues = salaries
    .filter((s) => (s.status || "").toLowerCase() !== "paid")
    .reduce((acc, s) => acc + (Number(s.net_salary) || 0), 0);
  const totalBaseSalary = salaries.reduce(
    (acc, s) => acc + (Number(s.base_salary) || 0),
    0
  );
  const totalOvertimeSalary = salaries.reduce(
    (acc, s) => acc + (Number(s.overtime_salary) || 0),
    0
  );
  const totalDeductions = salaries.reduce(
    (acc, s) => acc + (Number(s.deductions) || 0),
    0
  );
  const totalBonuses = salaries.reduce(
    (acc, s) => acc + (Number(s.bonuses) || 0),
    0
  );

  const exportCSV = () => {
    if (!salaries.length) return;
    let csv = "Staff Name,Period,Hours Worked,Base Rate,Base Salary,OT Hours,OT Rate,OT Salary,Deductions,Bonuses,Net Salary,Status\n";
    salaries.forEach((s) => {
      csv += `"${s.staff?.name || "-"}","${s.month} ${s.year}","${s.total_hours_month || 0}","${s.hourly_rate_base || 0}","${s.base_salary || 0}","${s.overtime_hours || 0}","${s.overtime_hourly_rate || 0}","${s.overtime_salary || 0}","${s.deductions || 0}","${s.bonuses || 0}","${s.net_salary || 0}","${s.status || "-"}"\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `staff_current_dues_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Payroll dues report exported to CSV");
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
              background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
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
                    <FaFileInvoiceDollar className="fs-5" style={{ color: "#7dd3fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Staff Current Dues & Payroll Statements</h4>
                      <span className="badge bg-info text-white px-2 py-1 fs-1 rounded-pill">
                        Accrual Ledger
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Track accrued staff earnings, overtime liabilities, deductions, and outstanding net payout balances.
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
                  to="/payment/pay-salary"
                  className="btn btn-primary btn-sm d-flex align-items-center gap-1 px-3 py-2 rounded-3 shadow-sm text-white"
                >
                  <FaHandHoldingUsd /> Disburse Salary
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
                  borderLeft: "4px solid #f43f5e",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Pending Dues</span>
                    <h3 className="fw-bold text-danger mt-2 mb-1">{formatINR(totalPendingDues)}</h3>
                    <span className="text-danger fs-1 fw-semibold">Outstanding Payroll Liability</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(244, 63, 94, 0.1)", color: "#f43f5e" }}
                  >
                    <FaHourglassHalf className="fs-5" />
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
                    <span className="text-muted fs-2 fw-medium text-uppercase">Total Base Salary</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{formatINR(totalBaseSalary)}</h3>
                    <span className="text-muted fs-1">Standard logged hours pay</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}
                  >
                    <FaMoneyBillWave className="fs-5" />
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
                    <span className="text-muted fs-2 fw-medium text-uppercase">Total OT Payouts</span>
                    <h3 className="fw-bold text-dark mt-2 mb-1">{formatINR(totalOvertimeSalary)}</h3>
                    <span className="text-warning-emphasis fs-1 fw-semibold">Overtime Accruals</span>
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
                  borderLeft: "4px solid #10b981",
                }}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <span className="text-muted fs-2 fw-medium text-uppercase">Net Total Payroll</span>
                    <h3 className="fw-bold text-success mt-2 mb-1">{formatINR(totalNetPayroll)}</h3>
                    <span className="text-muted fs-1">All {totalSalariesCount} statements</span>
                  </div>
                  <div
                    className="p-2 rounded-3 d-flex align-items-center justify-content-center"
                    style={{ background: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}
                  >
                    <FaUserCheck className="fs-5" />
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
                    className={`btn ${statusFilter === "pending" ? "btn-danger" : "btn-outline-secondary"}`}
                    onClick={() => setStatusFilter("pending")}
                  >
                    Pending / Dues
                  </button>
                  <button
                    type="button"
                    className={`btn ${statusFilter === "paid" ? "btn-success" : "btn-outline-secondary"}`}
                    onClick={() => setStatusFilter("paid")}
                  >
                    Paid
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
                emptyMessage="No salary statement records found."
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
                  header="Logged Hours"
                  body={(rowData) => (
                    <div>
                      <span className="fw-semibold text-dark">{rowData.total_hours_month || 0} hrs</span>
                      <small className="text-muted d-block fs-1">@ ₹{rowData.hourly_rate_base}/hr</small>
                    </div>
                  )}
                  sortable
                  style={{ minWidth: "120px" }}
                />
                <Column
                  field="base_salary"
                  header="Base Pay"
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
                    <span className="fw-bold text-primary fs-3">{formatINR(rowData.net_salary)}</span>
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

export default CurrentDues;
