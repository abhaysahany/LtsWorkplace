import React, { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { getProjectProfitabilityReport } from "../../../services/AuthServices";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import ReportDateFilter from "./ReportDateFilter";
import {
  FaFolder,
  FaFileExport,
  FaPrint,
  FaSearch,
  FaEye,
  FaCheckCircle,
  FaLayerGroup,
} from "react-icons/fa";

function ProjectProfitability() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [filterParams, setFilterParams] = useState({ filter_type: "all" });

  const loadData = async (params = filterParams) => {
    setLoading(true);
    try {
      const res = await getProjectProfitabilityReport(params);
      if (res.data && res.data.status === 200) {
        setData(res.data.data);
      } else {
        toast.error("Failed to load project profitability report");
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
  const projects = data?.projects || [];
  const activePeriodLabel = data?.period_label || "All Time";

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.project_title?.toLowerCase().includes(search.toLowerCase()) ||
      p.client_source?.toLowerCase().includes(search.toLowerCase()) ||
      p.project_id_code?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const exportCSV = () => {
    if (!filteredProjects.length) return;
    let csv = `Project ID,Project Title,Client / Source,Status,Contract Value (INR),Received Amount (INR),Due Balance (INR),Collection Rate (%)\n`;
    filteredProjects.forEach((p) => {
      csv += `"${p.project_id_code}","${p.project_title}","${p.client_source}","${p.status}",${p.invoiced_amount},${p.received_amount},${p.balance_due},${p.collection_rate}%\n`;
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `project-profitability-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Project report exported to CSV");
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Executive Header Banner */}
          <div
            className="card py-3 px-4 mb-4 border-0 shadow-sm rounded-4"
            style={{
              background: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
              color: "#fff",
            }}
          >
            <div className="row align-items-center">
              <div className="col-12 col-md-8">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 p-3 d-flex align-items-center justify-content-center"
                    style={{
                      background: "rgba(0, 0, 0, 0.15)",
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                      width: "54px",
                      height: "54px",
                    }}
                  >
                    <FaFolder className="fs-5" style={{ color: "#ffffff" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Project Profitability & Performance</h4>
                      <span className="badge bg-dark bg-opacity-50 text-white px-2 py-1 fs-1 rounded-pill">
                        Contract Audit
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Contract values, collected receivables, outstanding client balances, and delivery collection rates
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
                <span className="visually-hidden">Loading Project Analytics...</span>
              </div>
              <p className="mt-3 text-muted fw-semibold">Calculating project receivables and margins...</p>
            </div>
          ) : (
            <>
              {/* KPI Summary Cards */}
              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6 col-xl-3">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)",
                      borderLeft: "4px solid #3b82f6",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-2 text-uppercase">Total Contract Value</span>
                    <h3 className="fw-bolder text-primary my-1">{formatCurrency(summary.total_contract_value)}</h3>
                    <div className="fs-2 text-muted">{summary.total_projects} Total Projects</div>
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
                    <span className="text-muted fw-semibold fs-2 text-uppercase">Collected Revenue</span>
                    <h3 className="fw-bolder text-success my-1">{formatCurrency(summary.total_collected)}</h3>
                    <div className="fs-2 text-muted">
                      Collection Rate: <strong>{summary.overall_collection_rate}%</strong>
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
                    <span className="text-muted fw-semibold fs-2 text-uppercase">Outstanding Receivables</span>
                    <h3 className="fw-bolder text-danger my-1">{formatCurrency(summary.total_outstanding)}</h3>
                    <div className="fs-2 text-muted">Uncollected Balances</div>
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
                    <span className="text-muted fw-semibold fs-2 text-uppercase">Project Pipeline</span>
                    <h3 className="fw-bolder text-info my-1">
                      {summary.active_projects} <span className="fs-2 fw-normal text-muted">Active</span>
                    </h3>
                    <div className="fs-2 text-muted">{summary.completed_projects} Completed Deliverables</div>
                  </div>
                </div>
              </div>

              {/* Search & Status Tab Bar */}
              <div className="card border-0 shadow-sm rounded-4 mb-4 bg-white">
                <div className="card-body p-3">
                  <div className="row g-3 align-items-center">
                    <div className="col-12 col-md-6">
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0">
                          <FaSearch className="text-muted" />
                        </span>
                        <input
                          type="text"
                          className="form-control border-start-0 ps-0 fs-2"
                          placeholder="Search project title, client source or ID code..."
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="col-12 col-md-6 d-flex justify-content-md-end gap-2 flex-wrap">
                      <button
                        className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                          statusFilter === "all" ? "btn-primary shadow-sm" : "btn-light"
                        }`}
                        onClick={() => setStatusFilter("all")}
                      >
                        All ({projects.length})
                      </button>
                      <button
                        className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                          statusFilter === "Active" ? "btn-primary shadow-sm" : "btn-light"
                        }`}
                        onClick={() => setStatusFilter("Active")}
                      >
                        Active
                      </button>
                      <button
                        className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                          statusFilter === "Completed" ? "btn-primary shadow-sm" : "btn-light"
                        }`}
                        onClick={() => setStatusFilter("Completed")}
                      >
                        Completed
                      </button>
                      <button
                        className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                          statusFilter === "Dumped" ? "btn-primary shadow-sm" : "btn-light"
                        }`}
                        onClick={() => setStatusFilter("Dumped")}
                      >
                        Dumped
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Project Profitability Table */}
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr className="fs-2 text-uppercase text-muted">
                          <th className="ps-4">Project & Client</th>
                          <th>Status</th>
                          <th className="text-end">Contract Price</th>
                          <th className="text-end">Collected</th>
                          <th className="text-end">Pending Due</th>
                          <th style={{ width: "20%" }}>Collection Progress</th>
                          <th className="text-center pe-4">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredProjects.map((pro) => (
                          <tr key={pro.id}>
                            <td className="ps-4">
                              <div className="fw-bold text-dark fs-2">{pro.project_title}</div>
                              <div className="fs-1 text-muted d-flex align-items-center gap-2">
                                <span className="badge bg-light text-secondary border">{pro.project_id_code}</span>
                                <span>Source: {pro.client_source}</span>
                              </div>
                            </td>
                            <td>
                              <span
                                className={`badge rounded-pill ${
                                  pro.status === "Completed"
                                    ? "bg-success-subtle text-success"
                                    : pro.status === "Active"
                                    ? "bg-primary-subtle text-primary"
                                    : "bg-secondary-subtle text-secondary"
                                }`}
                              >
                                {pro.status}
                              </span>
                            </td>
                            <td className="text-end font-monospace fw-semibold text-dark fs-2">
                              {formatCurrency(pro.invoiced_amount)}
                            </td>
                            <td className="text-end font-monospace fw-bold text-success fs-2">
                              {formatCurrency(pro.received_amount)}
                            </td>
                            <td className="text-end font-monospace fw-bold text-danger fs-2">
                              {formatCurrency(pro.balance_due)}
                            </td>
                            <td>
                              <div className="d-flex justify-content-between fs-1 mb-1 fw-semibold">
                                <span>{pro.collection_rate}%</span>
                                <span className="text-muted">{pro.balance_due === 0 ? "Settled" : "Pending"}</span>
                              </div>
                              <div className="progress" style={{ height: "6px" }}>
                                <div
                                  className={`progress-bar ${
                                    pro.collection_rate >= 100
                                      ? "bg-success"
                                      : pro.collection_rate > 50
                                      ? "bg-primary"
                                      : "bg-warning"
                                  }`}
                                  style={{ width: `${Math.min(pro.collection_rate, 100)}%` }}
                                ></div>
                              </div>
                            </td>
                            <td className="text-center pe-4">
                              <Link
                                to={`/user/projects/edit-details/${pro.id}`}
                                className="btn btn-light btn-sm rounded-3 px-2 py-1"
                                title="View Project Dossier"
                              >
                                <FaEye className="text-primary" />
                              </Link>
                            </td>
                          </tr>
                        ))}
                        {filteredProjects.length === 0 && (
                          <tr>
                            <td colSpan="7" className="text-center py-5 text-muted fs-2">
                              No projects matching the selected period and search filters.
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

export default ProjectProfitability;
