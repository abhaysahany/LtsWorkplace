import React, { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { getPayrollAnalyticsReport } from "../../../services/AuthServices";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import ReportDateFilter from "./ReportDateFilter";
import {
  FaUsers,
  FaFileExport,
  FaPrint,
  FaMoneyBillWave,
  FaExclamationCircle,
  FaUserTie,
  FaUniversity,
  FaCoins,
} from "react-icons/fa";

function PayrollAnalytics() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [filterParams, setFilterParams] = useState({ filter_type: "all" });

  const loadData = async (params = filterParams) => {
    setLoading(true);
    try {
      const res = await getPayrollAnalyticsReport(params);
      if (res.data && res.data.status === 200) {
        setData(res.data.data);
      } else {
        toast.error("Failed to load payroll analytics report");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(filterParams);
  }, []);

  const handleFilterChange = (newParams) => {
    setFilterParams(newParams);
    loadData(newParams);
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(val || 0);
  };

  const summary = data?.summary || {};
  const deptBreakdown = data?.department_breakdown || [];
  const recentPayouts = data?.recent_salary_payouts || [];
  const activePeriodLabel = data?.period_label || "All Time";

  const exportCSV = () => {
    if (!recentPayouts.length) return;
    let csv = `ID,Staff Member,Role / Department,Bank / Cash Account,Amount (INR),Date\n`;
    recentPayouts.forEach((p) => {
      csv += `"${p.id}","${p.staff ? p.staff.name : "N/A"}","${p.staff ? p.staff.role : "N/A"}","${p.bank ? p.bank.name : "Cash Desk"}",${p.amount},"${p.paid_date || p.created_at}"\n`;
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payroll-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Payroll statement exported to CSV");
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Executive Header */}
          <div
            className="card py-3 px-4 mb-4 border-0 shadow-sm rounded-4"
            style={{
              background: "linear-gradient(135deg, #4a0e4e 0%, #811388 50%, #b8255f 100%)",
              color: "#fff",
            }}
          >
            <div className="row align-items-center">
              <div className="col-12 col-md-8">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 p-3 d-flex align-items-center justify-content-center"
                    style={{
                      background: "rgba(255, 255, 255, 0.15)",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      width: "54px",
                      height: "54px",
                    }}
                  >
                    <FaUsers className="fs-5" style={{ color: "#ffffff" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Payroll & Compensation Analytics</h4>
                      <span className="badge bg-light text-dark px-2 py-1 fs-1 rounded-pill fw-bold">
                        Staff Audit
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Organizational salary disbursements, department allocation, and accrued payroll dues
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <button
                    onClick={exportCSV}
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaFileExport /> Export CSV
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaPrint /> Print
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Date & Period Filter Component */}
          <ReportDateFilter onFilterChange={handleFilterChange} activeLabel={activePeriodLabel} />

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
                <span className="visually-hidden">Compiling Payroll Statistics...</span>
              </div>
              <p className="mt-3 text-muted fw-semibold">Auditing staff salaries and department allocations...</p>
            </div>
          ) : (
            <>
              {/* Topline Summary KPI Matrix */}
              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)",
                      borderLeft: "4px solid #3b82f6",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-2 text-uppercase">Total Headcount</span>
                    <h3 className="fw-bolder text-primary my-1">
                      {summary.total_staff} <span className="fs-2 fw-normal text-muted">Staff</span>
                    </h3>
                    <div className="fs-2 text-muted">{summary.active_staff} Active Employees</div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #ecfdf5 0%, #ffffff 100%)",
                      borderLeft: "4px solid #10b981",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-2 text-uppercase">Salaries Disbursed</span>
                    <h3 className="fw-bolder text-success my-1">{formatCurrency(summary.total_paid_ytd)}</h3>
                    <div className="fs-2 text-muted">{summary.total_payout_transactions} Payout Vouchers</div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #fff1f2 0%, #ffffff 100%)",
                      borderLeft: "4px solid #f43f5e",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-2 text-uppercase">Current Salary Dues</span>
                    <h3 className="fw-bolder text-danger my-1">{formatCurrency(summary.total_pending_dues)}</h3>
                    <div className="fs-2 text-muted">Pending Payroll Liabilities</div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #f0fdfa 0%, #ffffff 100%)",
                      borderLeft: "4px solid #14b8a6",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-2 text-uppercase">Avg Cost per Employee</span>
                    <h3 className="fw-bolder text-info my-1">
                      {formatCurrency(
                        summary.total_staff > 0 ? summary.total_paid_ytd / summary.total_staff : 0
                      )}
                    </h3>
                    <div className="fs-2 text-muted">Cumulative Period Spend</div>
                  </div>
                </div>
              </div>

              {/* Department Breakdown Matrix */}
              <div className="row g-4 mb-4">
                <div className="col-12 col-lg-5">
                  <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                    <div className="card-header bg-white border-0 pt-4 px-4 pb-2">
                      <h5 className="fw-bold mb-0">Role & Department Allocation</h5>
                      <p className="text-muted fs-2 mb-0">Salary spend distributed across team roles</p>
                    </div>
                    <div className="card-body px-4 pb-4">
                      <div className="d-flex flex-column gap-3 mt-2">
                        {deptBreakdown.map((dept, idx) => {
                          const percent =
                            summary.total_paid_ytd > 0
                              ? (dept.total_paid / summary.total_paid_ytd) * 100
                              : 0;

                          return (
                            <div key={idx} className="p-3 border rounded-3 bg-white">
                              <div className="d-flex justify-content-between align-items-center mb-1">
                                <div>
                                  <span className="fw-bold text-dark fs-2">{dept.role}</span>
                                  <span className="badge bg-light text-secondary ms-2 border fs-1">
                                    {dept.staff_count} Staff
                                  </span>
                                </div>
                                <span className="fw-bold text-primary fs-2">{formatCurrency(dept.total_paid)}</span>
                              </div>
                              <div className="progress" style={{ height: "6px" }}>
                                <div
                                  className="progress-bar bg-primary"
                                  style={{ width: `${percent}%` }}
                                ></div>
                              </div>
                            </div>
                          );
                        })}
                        {deptBreakdown.length === 0 && (
                          <div className="text-center py-4 text-muted fs-2">No department records available.</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Salary Disbursements Ledger */}
                <div className="col-12 col-lg-7">
                  <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden bg-white">
                    <div className="card-header bg-white border-0 pt-4 px-4 pb-2 d-flex justify-content-between align-items-center">
                      <div>
                        <h5 className="fw-bold mb-0">Salary Disbursements Ledger</h5>
                        <p className="text-muted fs-2 mb-0">Processed employee compensation payouts in period</p>
                      </div>
                      <Link to="/payment/pay-salary" className="btn btn-primary btn-sm rounded-pill px-3">
                        Disburse Salary
                      </Link>
                    </div>
                    <div className="card-body p-0">
                      <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                          <thead className="table-light">
                            <tr className="fs-2 text-uppercase text-muted">
                              <th className="ps-4">Employee</th>
                              <th>Account</th>
                              <th>Reference / Date</th>
                              <th className="text-end pe-4">Disbursed Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {recentPayouts.map((pay) => (
                              <tr key={pay.id}>
                                <td className="ps-4">
                                  <div className="fw-bold text-dark fs-2">{pay.staff ? pay.staff.name : "Staff Member"}</div>
                                  <small className="text-muted fs-1">{pay.staff ? pay.staff.role : "General Staff"}</small>
                                </td>
                                <td>
                                  <span className="badge bg-light text-dark border">
                                    {pay.bank ? pay.bank.name : "Cash Desk"}
                                  </span>
                                </td>
                                <td className="text-muted fs-2">
                                  <div>{pay.transaction_reference || "Direct Disbursement"}</div>
                                  <div>{pay.paid_date || (pay.created_at ? pay.created_at.slice(0, 10) : "N/A")}</div>
                                </td>
                                <td className="text-end pe-4 font-monospace fw-bold text-success fs-2">
                                  {formatCurrency(pay.amount)}
                                </td>
                              </tr>
                            ))}
                            {recentPayouts.length === 0 && (
                              <tr>
                                <td colSpan="4" className="text-center py-4 text-muted fs-2">
                                  No salary disbursements found for selected timeframe.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export default PayrollAnalytics;
