import React, { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { getIncomeStatementReport } from "../../../services/AuthServices";
import toast from "react-hot-toast";
import ReportDateFilter from "./ReportDateFilter";
import {
  FaFileInvoiceDollar,
  FaFileExport,
  FaPrint,
  FaChartPie,
  FaArrowDown,
  FaArrowUp,
  FaCoins,
} from "react-icons/fa";

function IncomeExpenseStatement() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [filterParams, setFilterParams] = useState({ filter_type: "all" });

  const loadData = async (params = filterParams) => {
    setLoading(true);
    try {
      const res = await getIncomeStatementReport(params);
      if (res.data && res.data.status === 200) {
        setData(res.data.data);
      } else {
        toast.error("Failed to load Income & Expense Statement");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error fetching P&L data");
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

  const revenue = data?.revenue || {};
  const expenses = data?.expenses || {};
  const profitability = data?.profitability || {};
  const metadata = data?.period_metadata || {};
  const expenseCategories = expenses?.categories || [];
  const activePeriodLabel = data?.period_label || "All Time";

  const exportCSV = () => {
    if (!data) return;
    let csv = "INCOME & EXPENSES STATEMENT (P&L REPORT)\n";
    csv += `Period: ${activePeriodLabel} (${metadata.start_date} to ${metadata.end_date})\n\n`;
    csv += "CATEGORY,SUBCATEGORY,AMOUNT (INR)\n";
    csv += `REVENUE,Invoiced Projects,${revenue.invoiced_projects}\n`;
    csv += `REVENUE,Invoiced Addons,${revenue.invoiced_addons}\n`;
    csv += `REVENUE,TOTAL REVENUE,${revenue.total_invoiced_revenue}\n`;
    csv += `REVENUE,Cash Collected,${revenue.collected_revenue}\n\n`;
    csv += `EXPENSES,Staff Payroll,${expenses.staff_payroll}\n`;
    csv += `EXPENSES,Operational Expenses,${expenses.operational_expenses}\n`;
    expenseCategories.forEach((cat) => {
      csv += `EXPENSES,${cat.name},${cat.amount}\n`;
    });
    csv += `EXPENSES,TOTAL OPEX,${expenses.total_opex}\n\n`;
    csv += `PROFITABILITY,Gross Profit,${profitability.gross_profit}\n`;
    csv += `PROFITABILITY,Net Operating Profit,${profitability.net_operating_profit}\n`;
    csv += `PROFITABILITY,Net Profit Margin (%),${profitability.net_margin}%\n`;

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `income-expenses-statement-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("P&L statement exported to CSV");
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Executive Header */}
          <div
            className="card py-3 px-4 mb-4 border-0 shadow-sm rounded-4"
            style={{
              background: "linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)",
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
                    <FaFileInvoiceDollar className="fs-5" style={{ color: "#ffffff" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Income & Expenses Statement</h4>
                      <span className="badge bg-warning text-dark px-2 py-1 fs-1 rounded-pill fw-bold">
                        P&L Audit
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Standard GAAP operating revenue, client billings, and organizational overheads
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
                    <FaPrint /> Print P&L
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
                <span className="visually-hidden">Compiling Statement...</span>
              </div>
              <p className="mt-3 text-muted fw-semibold">Auditing ledgers and calculating margins...</p>
            </div>
          ) : (
            <>
              {/* Topline P&L KPI Cards */}
              <div className="row g-3 mb-4">
                <div className="col-12 col-md-4">
                  <div
                    className="card border-0 shadow-sm rounded-4 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #ecfdf5 0%, #ffffff 100%)",
                      borderLeft: "4px solid #10b981",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-2 text-uppercase">1. Gross Revenue Invoiced</span>
                    <h3 className="fw-bolder text-success my-1">{formatCurrency(revenue.total_invoiced_revenue)}</h3>
                    <div className="d-flex justify-content-between fs-2 text-muted">
                      <span>Projects: {formatCurrency(revenue.invoiced_projects)}</span>
                      <span>Addons: {formatCurrency(revenue.invoiced_addons)}</span>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div
                    className="card border-0 shadow-sm rounded-4 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #fff1f2 0%, #ffffff 100%)",
                      borderLeft: "4px solid #f43f5e",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-2 text-uppercase">2. Operating Expenses (OPEX)</span>
                    <h3 className="fw-bolder text-danger my-1">{formatCurrency(expenses.total_opex)}</h3>
                    <div className="d-flex justify-content-between fs-2 text-muted">
                      <span>Salaries: {formatCurrency(expenses.staff_payroll)}</span>
                      <span>Overheads: {formatCurrency(expenses.operational_expenses)}</span>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div
                    className="card border-0 shadow-sm rounded-4 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)",
                      borderLeft: "4px solid #3b82f6",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-2 text-uppercase">3. Net Operating Income</span>
                    <h3 className={`fw-bolder my-1 ${profitability.net_operating_profit >= 0 ? "text-primary" : "text-danger"}`}>
                      {formatCurrency(profitability.net_operating_profit)}
                    </h3>
                    <div className="d-flex justify-content-between fs-2 text-muted">
                      <span>Margin: <strong className="text-primary">{profitability.net_margin}%</strong></span>
                      <span>Gross Profit: {formatCurrency(profitability.gross_profit)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Formal Statement Sheet */}
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
                <div className="card-header bg-white border-0 pt-4 px-4 pb-3 d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="fw-bold mb-0">Statement of Profit and Loss</h5>
                    <p className="text-muted fs-2 mb-0">
                      Reporting timeframe: <span className="fw-semibold text-dark">{metadata.start_date}</span> to{" "}
                      <span className="fw-semibold text-dark">{metadata.end_date}</span>
                    </p>
                  </div>
                  <span className="badge bg-light text-secondary border px-3 py-2 rounded-pill fs-2">
                    Figures in INR (₹)
                  </span>
                </div>

                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-bordered mb-0 align-middle">
                      <thead className="table-light">
                        <tr className="fs-2 text-uppercase text-muted">
                          <th style={{ width: "60%" }} className="ps-4">Accounting Line Item</th>
                          <th style={{ width: "20%" }} className="text-end">Sub-Total</th>
                          <th style={{ width: "20%" }} className="text-end pe-4">Total Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {/* SECTION 1: REVENUE */}
                        <tr className="table-primary table-opacity-10 fw-bold">
                          <td colSpan="3" className="ps-4 text-primary text-uppercase fs-2">
                            I. OPERATING REVENUE & BILLINGS
                          </td>
                        </tr>
                        <tr>
                          <td className="ps-4">
                            <span className="fw-semibold text-dark fs-2">Contracted Project Revenue</span>
                            <div className="text-muted fs-1">Deliverable billing contracts across active projects</div>
                          </td>
                          <td className="text-end font-monospace fs-2">{formatCurrency(revenue.invoiced_projects)}</td>
                          <td></td>
                        </tr>
                        <tr>
                          <td className="ps-4">
                            <span className="fw-semibold text-dark fs-2">Addon Deliverables & Modules</span>
                            <div className="text-muted fs-1">Supplementary change requests & feature addons</div>
                          </td>
                          <td className="text-end font-monospace fs-2">{formatCurrency(revenue.invoiced_addons)}</td>
                          <td></td>
                        </tr>
                        <tr className="table-light fw-bold">
                          <td className="ps-4 text-dark fs-2">GROSS INVOICED REVENUE</td>
                          <td></td>
                          <td className="text-end pe-4 text-success font-monospace fs-3">
                            {formatCurrency(revenue.total_invoiced_revenue)}
                          </td>
                        </tr>
                        <tr>
                          <td className="ps-4 text-muted fst-italic fs-2">
                            * Actual Cash Collected from Clients (Inward Receipts)
                          </td>
                          <td className="text-end font-monospace text-muted fs-2">{formatCurrency(revenue.collected_revenue)}</td>
                          <td className="text-end pe-4 fs-2 text-muted">
                            (Pending: {formatCurrency(revenue.outstanding_receivables)})
                          </td>
                        </tr>

                        {/* SECTION 2: DIRECT PROJECT EXPENSES */}
                        <tr className="table-warning table-opacity-10 fw-bold">
                          <td colSpan="3" className="ps-4 text-dark text-uppercase fs-2">
                            II. DIRECT OPERATIONAL COSTS
                          </td>
                        </tr>
                        <tr>
                          <td className="ps-4">
                            <span className="fw-semibold text-dark fs-2">Staff Payroll & Engineer Compensation</span>
                            <div className="text-muted fs-1">Engineering, design, management wages disbursed</div>
                          </td>
                          <td className="text-end font-monospace fs-2">{formatCurrency(expenses.staff_payroll)}</td>
                          <td></td>
                        </tr>
                        <tr className="table-light fw-bold">
                          <td className="ps-4 text-dark fs-2">GROSS PROFIT (Revenue - Direct Payroll)</td>
                          <td></td>
                          <td className="text-end pe-4 text-primary font-monospace fs-3">
                            {formatCurrency(profitability.gross_profit)}
                          </td>
                        </tr>

                        {/* SECTION 3: OPERATING EXPENSES (OPEX) */}
                        <tr className="table-danger table-opacity-10 fw-bold">
                          <td colSpan="3" className="ps-4 text-danger text-uppercase fs-2">
                            III. GENERAL & ADMINISTRATIVE EXPENSES (OPEX)
                          </td>
                        </tr>
                        {expenseCategories.map((cat, idx) => (
                          <tr key={idx}>
                            <td className="ps-4">
                              <span className="fw-semibold text-dark fs-2">{cat.name}</span>
                              <span className="badge bg-light text-secondary ms-2 border fs-1">{cat.type}</span>
                            </td>
                            <td className="text-end font-monospace fs-2">{formatCurrency(cat.amount)}</td>
                            <td></td>
                          </tr>
                        ))}
                        {expenseCategories.length === 0 && (
                          <tr>
                            <td className="ps-4 text-muted fst-italic fs-2">Other General Administrative Outflows</td>
                            <td className="text-end font-monospace fs-2">{formatCurrency(expenses.operational_expenses)}</td>
                            <td></td>
                          </tr>
                        )}
                        <tr className="table-light fw-bold">
                          <td className="ps-4 text-dark fs-2">TOTAL OPERATING EXPENSES (OPEX)</td>
                          <td></td>
                          <td className="text-end pe-4 text-danger font-monospace fs-3">
                            {formatCurrency(expenses.total_opex)}
                          </td>
                        </tr>

                        {/* SECTION 4: NET OPERATING INCOME */}
                        <tr className="table-success table-opacity-25 fw-bold fs-3">
                          <td className="ps-4 text-dark py-3">
                            NET OPERATING INCOME / EBITDA
                            <div className="fs-2 fw-normal text-muted">
                              Net Profit Margin: <strong className="text-dark">{profitability.net_margin}%</strong>
                            </div>
                          </td>
                          <td className="text-end text-muted font-monospace py-3 fs-2">
                            {profitability.net_margin}%
                          </td>
                          <td className="text-end pe-4 text-success font-monospace py-3 fs-4">
                            {formatCurrency(profitability.net_operating_profit)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Revenue Breakdown by Source Card */}
              <div className="row g-4">
                <div className="col-12 col-md-6">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-4 bg-white">
                    <h6 className="fw-bold text-dark mb-3">Revenue By Client Account Source</h6>
                    <div className="d-flex flex-column gap-3">
                      <div>
                        <div className="d-flex justify-content-between fs-2 fw-semibold mb-1">
                          <span>N2N Solutions</span>
                          <span>{formatCurrency(revenue?.by_source?.n2n_solutions)}</span>
                        </div>
                        <div className="progress" style={{ height: "7px" }}>
                          <div
                            className="progress-bar bg-primary"
                            style={{
                              width: `${
                                revenue.total_invoiced_revenue > 0
                                  ? ((revenue?.by_source?.n2n_solutions || 0) / revenue.total_invoiced_revenue) * 100
                                  : 0
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="d-flex justify-content-between fs-2 fw-semibold mb-1">
                          <span>Personal / Direct Invoicing</span>
                          <span>{formatCurrency(revenue?.by_source?.personal)}</span>
                        </div>
                        <div className="progress" style={{ height: "7px" }}>
                          <div
                            className="progress-bar bg-info"
                            style={{
                              width: `${
                                revenue.total_invoiced_revenue > 0
                                  ? ((revenue?.by_source?.personal || 0) / revenue.total_invoiced_revenue) * 100
                                  : 0
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="d-flex justify-content-between fs-2 fw-semibold mb-1">
                          <span>Other Clients & Ancillary</span>
                          <span>{formatCurrency(revenue?.by_source?.others)}</span>
                        </div>
                        <div className="progress" style={{ height: "7px" }}>
                          <div
                            className="progress-bar bg-secondary"
                            style={{
                              width: `${
                                revenue.total_invoiced_revenue > 0
                                  ? ((revenue?.by_source?.others || 0) / revenue.total_invoiced_revenue) * 100
                                  : 0
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Profitability Health Summary */}
                <div className="col-12 col-md-6">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-4 bg-white">
                    <h6 className="fw-bold text-dark mb-3">Operating Margins & Runway Health</h6>
                    <div className="row g-3">
                      <div className="col-6">
                        <div className="p-3 bg-light rounded-3 text-center">
                          <span className="text-muted fs-2 d-block">Gross Margin</span>
                          <h4 className="fw-bold text-primary mb-0">{profitability.gross_margin}%</h4>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="p-3 bg-light rounded-3 text-center">
                          <span className="text-muted fs-2 d-block">Net Operating Margin</span>
                          <h4 className="fw-bold text-success mb-0">{profitability.net_margin}%</h4>
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="p-3 border rounded-3 bg-light d-flex justify-content-between align-items-center">
                          <div>
                            <span className="fw-semibold text-dark d-block fs-2">Cash-Based Net Inflow</span>
                            <small className="text-muted fs-1">Collected receipts minus all disbursements</small>
                          </div>
                          <h5 className={`fw-bold mb-0 ${profitability.cash_net_profit >= 0 ? "text-success" : "text-danger"}`}>
                            {formatCurrency(profitability.cash_net_profit)}
                          </h5>
                        </div>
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

export default IncomeExpenseStatement;
