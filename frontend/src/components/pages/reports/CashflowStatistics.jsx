import React, { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { getCashflowReport } from "../../../services/AuthServices";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import ReportDateFilter from "./ReportDateFilter";
import {
  FaMoneyBillWave,
  FaFileExport,
  FaPrint,
  FaWallet,
  FaArrowDown,
  FaArrowUp,
  FaUniversity,
  FaCoins,
  FaChartLine,
  FaCheckCircle,
} from "react-icons/fa";

function CashflowStatistics() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [filterParams, setFilterParams] = useState({ filter_type: "all" });

  const loadData = async (params = filterParams) => {
    setLoading(true);
    try {
      const res = await getCashflowReport(params);
      if (res.data && res.data.status === 200) {
        setData(res.data.data);
      } else {
        toast.error("Failed to load cashflow statistics");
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
  const monthlyTrend = data?.monthly_trend || [];
  const expenseBreakdown = data?.expense_breakdown || [];
  const banks = data?.banks || [];
  const recentActivity = data?.recent_activity || [];
  const activePeriodLabel = data?.period_label || "All Time";

  const maxBarValue = Math.max(
    ...monthlyTrend.map((m) => Math.max(m.inflow, m.outflow)),
    1000
  );

  const exportCSV = () => {
    if (!monthlyTrend.length) return;
    let csv = "Month,Inflow (INR),Outflow (INR),Net Cashflow (INR)\n";
    monthlyTrend.forEach((m) => {
      csv += `"${m.month}",${m.inflow},${m.outflow},${m.net}\n`;
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cashflow-statement-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Cashflow report exported to CSV");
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
                      width: "54px",
                      height: "54px",
                    }}
                  >
                    <FaChartLine className="fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Cashflow Analytics & Statistics</h4>
                      <span className="badge bg-success text-white px-2 py-1 fs-1 rounded-pill">
                        Real-Time Sync
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Liquid cash inflows, operational payouts, and net treasury margin runway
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

          {/* Unified Date & Period Filter Component */}
          <ReportDateFilter onFilterChange={handleFilterChange} activeLabel={activePeriodLabel} />

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
                <span className="visually-hidden">Loading Cashflow Analytics...</span>
              </div>
              <p className="mt-3 text-muted fw-semibold">Compiling financial metrics and bank ledgers...</p>
            </div>
          ) : (
            <>
              {/* KPI Ribbon */}
              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #ecfdf5 0%, #ffffff 100%)",
                      borderLeft: "4px solid #10b981",
                    }}
                  >
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="text-muted fw-semibold fs-2 text-uppercase">Total Cash Inflows</span>
                      <div className="p-2 rounded-circle bg-success-subtle text-success">
                        <FaArrowDown />
                      </div>
                    </div>
                    <h3 className="fw-bolder mb-1 text-success">{formatCurrency(summary.total_inflow)}</h3>
                    <div className="text-muted fs-2 d-flex align-items-center gap-1">
                      <FaCheckCircle className="text-success" />
                      Client & Addon Collections
                    </div>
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
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="text-muted fw-semibold fs-2 text-uppercase">Total Disbursements</span>
                      <div className="p-2 rounded-circle bg-danger-subtle text-danger">
                        <FaArrowUp />
                      </div>
                    </div>
                    <h3 className="fw-bolder mb-1 text-danger">{formatCurrency(summary.total_outflow)}</h3>
                    <div className="text-muted fs-2">
                      Salaries: {formatCurrency(summary.salary_outflow)}
                    </div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)",
                      borderLeft: "4px solid #3b82f6",
                    }}
                  >
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="text-muted fw-semibold fs-2 text-uppercase">Net Cashflow</span>
                      <div className="p-2 rounded-circle bg-primary-subtle text-primary">
                        <FaWallet />
                      </div>
                    </div>
                    <h3 className={`fw-bolder mb-1 ${summary.net_cashflow >= 0 ? "text-primary" : "text-danger"}`}>
                      {formatCurrency(summary.net_cashflow)}
                    </h3>
                    <div className="text-muted fs-2">
                      Margin: <strong className={summary.cashflow_margin >= 0 ? "text-success" : "text-danger"}>{summary.cashflow_margin}%</strong>
                    </div>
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
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="text-muted fw-semibold fs-2 text-uppercase">Treasury Liquidity</span>
                      <div className="p-2 rounded-circle bg-info-subtle text-info">
                        <FaUniversity />
                      </div>
                    </div>
                    <h3 className="fw-bolder mb-1 text-info">{formatCurrency(summary.total_liquidity)}</h3>
                    <div className="d-flex justify-content-between text-muted fs-2">
                      <span>Bank: {formatCurrency(summary.bank_liquidity)}</span>
                      <span>Cash: {formatCurrency(summary.cash_liquidity)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Trajectory & Expense Breakdown Matrix */}
              <div className="row g-4 mb-4">
                <div className="col-12 col-lg-8">
                  <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                    <div className="card-header bg-white border-0 pt-4 px-4 pb-2 d-flex justify-content-between align-items-center">
                      <div>
                        <h5 className="fw-bold mb-0">12-Month Inflow vs Outflow Trajectory</h5>
                        <p className="text-muted fs-2 mb-0">Monthly cash trend across past rolling year</p>
                      </div>
                      <div className="d-flex gap-3 fs-2 fw-semibold">
                        <span className="d-flex align-items-center gap-1">
                          <span className="badge bg-success p-1 rounded-circle"></span> Inflows
                        </span>
                        <span className="d-flex align-items-center gap-1">
                          <span className="badge bg-danger p-1 rounded-circle"></span> Outflows
                        </span>
                      </div>
                    </div>
                    <div className="card-body px-4 pb-4">
                      <div className="d-flex flex-column gap-3 mt-2">
                        {monthlyTrend.map((item, idx) => {
                          const inPercent = maxBarValue > 0 ? (item.inflow / maxBarValue) * 100 : 0;
                          const outPercent = maxBarValue > 0 ? (item.outflow / maxBarValue) * 100 : 0;

                          return (
                            <div key={idx} className="p-2 rounded-3 hover-bg-light transition-all border-bottom border-light">
                              <div className="d-flex justify-content-between align-items-center mb-1 fs-2 fw-semibold">
                                <span className="text-dark">{item.month}</span>
                                <div className="d-flex gap-3">
                                  <span className="text-success">+{formatCurrency(item.inflow)}</span>
                                  <span className="text-danger">-{formatCurrency(item.outflow)}</span>
                                  <span className={`badge ${item.net >= 0 ? "bg-success-subtle text-success" : "bg-danger-subtle text-danger"}`}>
                                    Net: {formatCurrency(item.net)}
                                  </span>
                                </div>
                              </div>
                              <div className="progress-stacked" style={{ height: "8px" }}>
                                <div
                                  className="progress"
                                  role="progressbar"
                                  style={{ width: `${Math.min(inPercent, 100)}%` }}
                                >
                                  <div className="progress-bar bg-success"></div>
                                </div>
                                <div
                                  className="progress ms-1"
                                  role="progressbar"
                                  style={{ width: `${Math.min(outPercent, 100)}%` }}
                                >
                                  <div className="progress-bar bg-danger"></div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expense Heads & Liquidity Matrix */}
                <div className="col-12 col-lg-4">
                  <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                    <div className="card-header bg-white border-0 pt-4 px-4 pb-2">
                      <h5 className="fw-bold mb-0">Expense Distribution</h5>
                      <p className="text-muted fs-2 mb-0">Disbursements by operational head</p>
                    </div>
                    <div className="card-body px-4 pb-4">
                      {/* Salary Share */}
                      <div className="mb-3 p-3 rounded-3 bg-light border border-light">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span className="fw-bold text-dark fs-2">Staff Payroll & Salaries</span>
                          <span className="fw-bold text-primary fs-2">{formatCurrency(summary.salary_outflow)}</span>
                        </div>
                        <div className="progress" style={{ height: "6px" }}>
                          <div
                            className="progress-bar bg-primary"
                            style={{
                              width: `${
                                summary.total_outflow > 0
                                  ? (summary.salary_outflow / summary.total_outflow) * 100
                                  : 0
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>

                      {/* Operational Heads */}
                      <div className="d-flex flex-column gap-2">
                        {expenseBreakdown.map((exp, index) => {
                          const percent =
                            summary.total_outflow > 0
                              ? (exp.total_amount / summary.total_outflow) * 100
                              : 0;
                          return (
                            <div key={index} className="p-2 border rounded-3 bg-white">
                              <div className="d-flex justify-content-between align-items-center fs-2 mb-1">
                                <span className="fw-semibold text-secondary">{exp.category}</span>
                                <span className="fw-bold text-dark">{formatCurrency(exp.total_amount)}</span>
                              </div>
                              <div className="progress" style={{ height: "5px" }}>
                                <div
                                  className="progress-bar bg-warning"
                                  style={{ width: `${percent}%` }}
                                ></div>
                              </div>
                            </div>
                          );
                        })}
                        {expenseBreakdown.length === 0 && (
                          <div className="text-center py-3 text-muted fs-2">No categorized expense records found</div>
                        )}
                      </div>

                      {/* Treasury Accounts Snapshot */}
                      <div className="mt-4 pt-3 border-top">
                        <h6 className="fw-bold mb-3 fs-2 text-uppercase text-muted">Accounts Snapshot</h6>
                        <div className="d-flex flex-column gap-2">
                          {banks.map((b) => (
                            <div key={b.id} className="d-flex justify-content-between align-items-center p-2 rounded-2 bg-light fs-2">
                              <div className="d-flex align-items-center gap-2">
                                {b.type === "Cash" ? (
                                  <FaCoins className="text-success" />
                                ) : (
                                  <FaUniversity className="text-primary" />
                                )}
                                <span className="fw-semibold">{b.name}</span>
                              </div>
                              <span className="fw-bold">{formatCurrency(b.balance)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Cashflow Activity Log */}
              <div className="card border-0 shadow-sm rounded-4 bg-white">
                <div className="card-header bg-white border-0 pt-4 px-4 pb-2 d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="fw-bold mb-0">Recent Cashflow Entries</h5>
                    <p className="text-muted fs-2 mb-0">Audit of latest collections and outward payouts in period</p>
                  </div>
                  <div className="d-flex gap-2">
                    <Link to="/payment/receive-payment-details" className="btn btn-outline-primary btn-sm rounded-pill px-3">
                      Payment Ledger
                    </Link>
                    <Link to="/payment/made-payout-details" className="btn btn-outline-secondary btn-sm rounded-pill px-3">
                      Payout Ledger
                    </Link>
                  </div>
                </div>
                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr className="fs-2 text-uppercase text-muted">
                          <th className="ps-4">Reference ID</th>
                          <th>Flow Type</th>
                          <th>Category / Description</th>
                          <th>Treasury Account</th>
                          <th>Date & Time</th>
                          <th className="text-end pe-4">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentActivity.map((log, idx) => (
                          <tr key={idx}>
                            <td className="ps-4 fw-semibold text-secondary fs-2">{log.id}</td>
                            <td>
                              <span
                                className={`badge rounded-pill ${
                                  log.type === "Inflow"
                                    ? "bg-success-subtle text-success"
                                    : "bg-danger-subtle text-danger"
                                }`}
                              >
                                {log.type === "Inflow" ? (
                                  <FaArrowDown className="me-1" />
                                ) : (
                                  <FaArrowUp className="me-1" />
                                )}
                                {log.type}
                              </span>
                            </td>
                            <td className="fw-semibold text-dark fs-2">{log.category}</td>
                            <td>
                              <span className="badge bg-light text-dark border">{log.account}</span>
                            </td>
                            <td className="text-muted fs-2">{log.date}</td>
                            <td className={`text-end pe-4 fw-bold fs-2 ${log.type === "Inflow" ? "text-success" : "text-danger"}`}>
                              {log.type === "Inflow" ? "+" : "-"} {formatCurrency(log.amount)}
                            </td>
                          </tr>
                        ))}
                        {recentActivity.length === 0 && (
                          <tr>
                            <td colSpan="6" className="text-center py-4 text-muted fs-2">
                              No cashflow records found for selected period.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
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

export default CashflowStatistics;
