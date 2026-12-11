import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import toast from "react-hot-toast";
import { getProjectDues } from "../../../services/AuthServices";
import {
  FaMoneyBillWave,
  FaSearch,
  FaFileExport,
  FaSyncAlt,
  FaThLarge,
  FaList,
  FaFolder,
  FaArrowRight,
  FaCheckCircle,
  FaExclamationCircle,
  FaRupeeSign,
  FaGlobe,
  FaBuilding,
  FaCalendarAlt,
} from "react-icons/fa";

const ProjectsDues = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("table"); // 'table' | 'grid'

  const getProjectData = async () => {
    setLoading(true);
    try {
      const response = await getProjectDues();
      if (response.data && response.data.status === 200) {
        setProjects(response.data.projects || []);
      } else {
        toast.error("Failed to fetch project dues");
      }
    } catch (error) {
      console.error("Error fetching project dues data:", error);
      toast.error("Error loading project dues");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProjectData();
  }, []);

  // Summary Metrics
  const stats = useMemo(() => {
    let totalDue = 0;
    let totalContractValue = 0;
    let totalCollected = 0;

    projects.forEach((p) => {
      const amt = parseFloat(p.amount) || 0;
      const bal = parseFloat(p.balance) || 0;
      totalContractValue += amt;
      totalDue += bal;
      totalCollected += Math.max(0, amt - bal);
    });

    const collectionRate =
      totalContractValue > 0
        ? Math.round((totalCollected / totalContractValue) * 100)
        : 0;

    return {
      count: projects.length,
      totalDue,
      totalContractValue,
      totalCollected,
      collectionRate,
    };
  }, [projects]);

  // Filtered List
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      return (
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.givenBy && p.givenBy.toLowerCase().includes(q)) ||
        (p.domain && p.domain.toLowerCase().includes(q)) ||
        (p.status && p.status.toLowerCase().includes(q))
      );
    });
  }, [projects, searchTerm]);

  // CSV Export
  const exportToCSV = () => {
    if (filteredProjects.length === 0) {
      toast.error("No project dues to export");
      return;
    }
    const headers = [
      "ID",
      "Project Name",
      "Client",
      "Domain",
      "Status",
      "Total Amount (INR)",
      "Balance Due (INR)",
      "Start Date",
    ];
    const rows = filteredProjects.map((p) => [
      p.id,
      `"${p.name || ""}"`,
      `"${p.givenBy || ""}"`,
      `"${p.domain || ""}"`,
      p.status || "Open",
      p.amount || "0.00",
      p.balance || "0.00",
      p.start_date || "N/A",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Project_Receivables_Dues_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Project dues exported to CSV");
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Executive Header */}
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
                    <FaMoneyBillWave className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Project Receivables & Dues</h4>
                      <span className="badge bg-warning text-dark px-2 py-1 fs-1 rounded-pill fw-semibold">
                        Inward Cashflow
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Track pending client installments, contract milestone balances & trigger payment intake
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/payment/addon-dues"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <span>Addon Dues</span>
                  </Link>
                  <Link
                    to="/banks/add-bank"
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-primary"
                  >
                    <span>Banks & Cash</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* KPI Ribbon */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #fef2f2 0%, #ffffff 100%)",
                  borderLeft: "4px solid #ef4444",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Total Outstanding Due</span>
                  <div className="p-2 rounded-circle bg-danger-subtle text-danger">
                    <FaExclamationCircle />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-danger">
                  ₹{stats.totalDue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </h3>
                <div className="mt-2 text-muted fs-2">Across {stats.count} Active Projects</div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #ecfdf5 0%, #ffffff 100%)",
                  borderLeft: "4px solid #10b981",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Total Collected Revenue</span>
                  <div className="p-2 rounded-circle bg-success-subtle text-success">
                    <FaCheckCircle />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-success">
                  ₹{stats.totalCollected.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </h3>
                <div className="mt-2 text-muted fs-2">Received into Bank / Cash</div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)",
                  borderLeft: "4px solid #4f46e5",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Total Portfolio Value</span>
                  <div className="p-2 rounded-circle bg-primary-subtle text-primary">
                    <FaFolder />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-dark">
                  ₹{stats.totalContractValue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </h3>
                <div className="mt-2 text-muted fs-2">Cumulative Contract Value</div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <div
                className="card border-0 shadow-sm rounded-4 h-100 p-3"
                style={{
                  background: "linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)",
                  borderLeft: "4px solid #3b82f6",
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted fw-semibold fs-2 text-uppercase">Collection Efficiency</span>
                  <div className="p-2 rounded-circle bg-info-subtle text-info">
                    <FaRupeeSign />
                  </div>
                </div>
                <h3 className="fw-bolder mb-0 text-primary">{stats.collectionRate}%</h3>
                <div className="progress mt-2" style={{ height: "6px" }}>
                  <div
                    className="progress-bar bg-primary"
                    role="progressbar"
                    style={{ width: `${stats.collectionRate}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Dues Register Card */}
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 bg-white">
            <div className="card-header bg-white py-3 px-4 border-bottom">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div className="d-flex align-items-center gap-2">
                  <h6 className="fw-bold text-dark mb-0">Outstanding Receivables List</h6>
                  <span className="badge bg-danger-subtle text-danger rounded-pill px-2">
                    {filteredProjects.length} with Dues
                  </span>
                </div>

                <div className="d-flex align-items-center gap-2">
                  {/* Search */}
                  <div className="input-group" style={{ maxWidth: "260px" }}>
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <FaSearch />
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0 ps-0 bg-light fs-2"
                      placeholder="Search project or client..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  {/* View Mode Switcher */}
                  <div className="btn-group border rounded-pill p-1 bg-light">
                    <button
                      type="button"
                      className={`btn btn-sm rounded-circle p-2 ${
                        viewMode === "table" ? "btn-white shadow-sm text-primary" : "text-muted"
                      }`}
                      onClick={() => setViewMode("table")}
                      title="Table View"
                    >
                      <FaList />
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-circle p-2 ${
                        viewMode === "grid" ? "btn-white shadow-sm text-primary" : "text-muted"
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
                    className="btn btn-outline-secondary btn-sm rounded-pill px-3 d-flex align-items-center gap-1"
                  >
                    <FaFileExport /> Export CSV
                  </button>

                  <button
                    type="button"
                    onClick={getProjectData}
                    className="btn btn-light btn-sm rounded-circle p-2 text-muted"
                  >
                    <FaSyncAlt className={loading ? "fa-spin" : ""} />
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary mb-3" role="status"></div>
                <p className="text-muted">Loading Project Dues...</p>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="text-center py-5">
                <FaCheckCircle className="fs-9 text-success mb-2 opacity-50" />
                <h6 className="fw-bold text-dark">Zero Outstanding Project Dues</h6>
                <p className="text-muted fs-2">All projects are fully paid or no dues match search criteria.</p>
              </div>
            ) : viewMode === "table" ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="ps-4 text-uppercase fs-1 fw-bold text-muted">Project & Domain</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Client Sponsor</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Contract Value</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Paid vs Due</th>
                      <th className="text-uppercase fs-1 fw-bold text-muted">Status</th>
                      <th className="pe-4 text-end text-uppercase fs-1 fw-bold text-muted">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProjects.map((p) => {
                      const totalAmt = parseFloat(p.amount) || 0;
                      const bal = parseFloat(p.balance) || 0;
                      const paid = Math.max(0, totalAmt - bal);
                      const paidPct = totalAmt > 0 ? Math.min(100, Math.round((paid / totalAmt) * 100)) : 0;

                      return (
                        <tr key={p.id}>
                          <td className="ps-4">
                            <div className="d-flex align-items-center gap-3">
                              <div
                                className="rounded-3 d-flex align-items-center justify-content-center text-white fw-bold shadow-sm"
                                style={{
                                  width: "42px",
                                  height: "42px",
                                  background: "linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)",
                                }}
                              >
                                <FaFolder />
                              </div>
                              <div>
                                <h6 className="fw-bold text-dark mb-0">{p.name}</h6>
                                {p.domain ? (
                                  <small className="text-muted fs-1 d-flex align-items-center gap-1">
                                    <FaGlobe className="text-primary" /> {p.domain}
                                  </small>
                                ) : (
                                  <small className="text-muted fs-1">No custom domain</small>
                                )}
                              </div>
                            </div>
                          </td>

                          <td>
                            <div className="fw-semibold text-dark">{p.givenBy || "Direct Client"}</div>
                            <small className="text-muted fs-1">
                              Start: {p.start_date ? new Date(p.start_date).toLocaleDateString("en-IN") : "N/A"}
                            </small>
                          </td>

                          <td>
                            <div className="fw-bold text-dark fs-3">
                              ₹{totalAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                            </div>
                          </td>

                          <td style={{ minWidth: "160px" }}>
                            <div className="d-flex justify-content-between fs-1 mb-1">
                              <span className="text-success fw-semibold">
                                Paid: ₹{paid.toLocaleString("en-IN")}
                              </span>
                              <span className="text-danger fw-bold">
                                Due: ₹{bal.toLocaleString("en-IN")}
                              </span>
                            </div>
                            <div className="progress" style={{ height: "6px" }}>
                              <div
                                className="progress-bar bg-success"
                                style={{ width: `${paidPct}%` }}
                              ></div>
                            </div>
                          </td>

                          <td>
                            <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-2 py-1">
                              {p.status || "Open"}
                            </span>
                          </td>

                          <td className="pe-4 text-end">
                            <Link
                              to={`/payment/receive-payment/${p.id}/Project`}
                              className="btn btn-sm btn-primary rounded-pill px-3 shadow-sm d-inline-flex align-items-center gap-1"
                            >
                              <FaMoneyBillWave /> Receive Payment
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              /* Grid View */
              <div className="card-body p-4">
                <div className="row g-3">
                  {filteredProjects.map((p) => {
                    const totalAmt = parseFloat(p.amount) || 0;
                    const bal = parseFloat(p.balance) || 0;
                    const paid = Math.max(0, totalAmt - bal);
                    const paidPct = totalAmt > 0 ? Math.min(100, Math.round((paid / totalAmt) * 100)) : 0;

                    return (
                      <div key={p.id} className="col-12 col-md-6 col-xl-4">
                        <div className="card border shadow-sm rounded-4 h-100 p-3 bg-white hover-shadow transition-all">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div>
                              <h5 className="fw-bold text-dark mb-0">{p.name}</h5>
                              <small className="text-muted">{p.givenBy || "Direct Client"}</small>
                            </div>
                            <span className="badge bg-primary-subtle text-primary rounded-pill px-2 py-1 fs-1">
                              {p.status || "Open"}
                            </span>
                          </div>

                          <div className="bg-light p-3 rounded-3 mb-3">
                            <div className="d-flex justify-content-between mb-1">
                              <span className="text-muted fs-2">Contract Value:</span>
                              <strong className="text-dark">₹{totalAmt.toLocaleString("en-IN")}</strong>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                              <span className="text-muted fs-2">Outstanding Due:</span>
                              <strong className="text-danger fs-4">₹{bal.toLocaleString("en-IN")}</strong>
                            </div>
                            <div className="progress" style={{ height: "6px" }}>
                              <div
                                className="progress-bar bg-success"
                                style={{ width: `${paidPct}%` }}
                              ></div>
                            </div>
                          </div>

                          <div className="mt-auto pt-2 border-top d-flex align-items-center justify-content-between">
                            <span className="text-muted fs-1">Paid: {paidPct}%</span>
                            <Link
                              to={`/payment/receive-payment/${p.id}/Project`}
                              className="btn btn-sm btn-primary rounded-pill px-3 shadow-sm"
                            >
                              <FaMoneyBillWave className="me-1" /> Receive Payment
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default ProjectsDues;
