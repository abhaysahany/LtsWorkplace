import React, { useContext, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { AuthContext } from "../../../services/Auth";
import { fetchProjectDashData } from "../../../services/AuthServices";
import {
  FaFolder,
  FaPlus,
  FaCheckCircle,
  FaVial,
  FaTruck,
  FaTrashAlt,
  FaLayerGroup,
  FaMobileAlt,
  FaGlobe,
  FaChartPie,
  FaEye,
  FaArrowRight,
  FaCalendarAlt,
} from "react-icons/fa";

function Dashboard() {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [website, setWebsite] = useState([]);
  const [apps, setApps] = useState([]);
  const [activeQueueTab, setActiveQueueTab] = useState("websites");
  const [data, setData] = useState({
    total_projects: 0,
    open_projects: 0,
    tested_projects: 0,
    given_projects: 0,
    completed_projects: 0,
    dump_projects: 0,
    projects_by_year: [0, 0, 0],
    projects_by_type: { app: 0, website: 0 },
    given_by: {
      n2n_solutions: { total: 0, open: 0, tested: 0, given: 0, completed: 0, dump: 0 },
      personal: { total: 0, open: 0, tested: 0, given: 0, completed: 0, dump: 0 },
      addon: { total: 0, open: 0, tested: 0, given: 0, completed: 0, dump: 0 },
    },
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetchProjectDashData();
      if (response.data && response.data.status === 200) {
        setData(response.data.data);
        setWebsite(response.data.data.open_pro_data || []);
        setApps(response.data.data.open_app_data || []);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalProjects =
    (data.given_by?.n2n_solutions?.total || 0) +
    (data.given_by?.personal?.total || 0) +
    (data.given_by?.addon?.total || 0);

  const openProjects =
    (data.given_by?.n2n_solutions?.open || 0) +
    (data.given_by?.personal?.open || 0) +
    (data.given_by?.addon?.open || 0);

  const testedProjects =
    (data.given_by?.n2n_solutions?.tested || 0) +
    (data.given_by?.personal?.tested || 0) +
    (data.given_by?.addon?.tested || 0);

  const givenProjects =
    (data.given_by?.n2n_solutions?.given || 0) +
    (data.given_by?.personal?.given || 0) +
    (data.given_by?.addon?.given || 0);

  const completedProjects =
    (data.given_by?.n2n_solutions?.completed || 0) +
    (data.given_by?.personal?.completed || 0) +
    (data.given_by?.addon?.completed || 0);

  const dumpProjects =
    (data.given_by?.n2n_solutions?.dump || 0) +
    (data.given_by?.personal?.dump || 0) +
    (data.given_by?.addon?.dump || 0);

  const completionRate = totalProjects > 0 ? Math.round((completedProjects / totalProjects) * 100) : 0;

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
                    <FaFolder className="fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Project Operations Terminal</h4>
                      <span className="badge bg-primary text-white px-2 py-1 fs-1 rounded-pill">
                        Executive Overview
                      </span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Welcome back, <strong className="text-white">{user?.data?.name || "Administrator"}</strong>. Real-time portfolio delivery and QA tracking.
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/user/projects/create-project"
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaPlus /> Create Project
                  </Link>
                  <Link
                    to="/user/projects/create-addon"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaPlus /> Addon
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
                <span className="visually-hidden">Loading Project Data...</span>
              </div>
              <p className="mt-3 text-muted fw-semibold">Compiling delivery matrices and active queues...</p>
            </div>
          ) : (
            <>
              {/* Deliverables KPI Grid */}
              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6 col-xl-2">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)",
                      borderLeft: "4px solid #3b82f6",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-1 text-uppercase">Total Deliverables</span>
                    <h3 className="fw-bolder text-primary my-1">{totalProjects}</h3>
                    <div className="fs-1 text-muted">All Registered Orders</div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-2">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #fef3c7 0%, #ffffff 100%)",
                      borderLeft: "4px solid #f59e0b",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-1 text-uppercase">In Development</span>
                    <h3 className="fw-bolder text-warning my-1">{openProjects}</h3>
                    <div className="fs-1 text-muted">Active Sprints</div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-2">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #f3e8ff 0%, #ffffff 100%)",
                      borderLeft: "4px solid #a855f7",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-1 text-uppercase">QA Tested</span>
                    <h3 className="fw-bolder text-purple my-1" style={{ color: "#9333ea" }}>{testedProjects}</h3>
                    <div className="fs-1 text-muted">Verified Builds</div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-2">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #f0fdfa 0%, #ffffff 100%)",
                      borderLeft: "4px solid #14b8a6",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-1 text-uppercase">Client Handoff</span>
                    <h3 className="fw-bolder text-info my-1">{givenProjects}</h3>
                    <div className="fs-1 text-muted">Given for UAT</div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-2">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #ecfdf5 0%, #ffffff 100%)",
                      borderLeft: "4px solid #10b981",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-1 text-uppercase">Delivered</span>
                    <h3 className="fw-bolder text-success my-1">{completedProjects}</h3>
                    <div className="fs-1 text-muted">
                      Rate: <strong className="text-success">{completionRate}%</strong>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-2">
                  <div
                    className="card border-0 shadow-sm rounded-4 h-100 p-3 bg-white"
                    style={{
                      background: "linear-gradient(135deg, #fff1f2 0%, #ffffff 100%)",
                      borderLeft: "4px solid #f43f5e",
                    }}
                  >
                    <span className="text-muted fw-semibold fs-1 text-uppercase">Dumped / Cancelled</span>
                    <h3 className="fw-bolder text-danger my-1">{dumpProjects}</h3>
                    <div className="fs-1 text-muted">Archived Orders</div>
                  </div>
                </div>
              </div>

              {/* ERP Statistical Analytics Suite */}
              <div className="row g-4 mb-4">
                {/* 3-Year Project Intake Growth Trend */}
                <div className="col-12 col-lg-7">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-4 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                          <FaChartPie className="text-primary" /> Multi-Year Production & Volume Trend
                        </h6>
                        <span className="text-muted fs-1">Annual deliverable throughput comparison</span>
                      </div>
                      <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-1 fs-1 fw-bold">
                        Historical Overview
                      </span>
                    </div>

                    {/* Chart Container */}
                    <div className="pt-3 pb-2">
                      {(() => {
                        const currentYear = new Date().getFullYear();
                        const yearLabels = [currentYear - 2, currentYear - 1, currentYear];
                        const yearCounts = Array.isArray(data.projects_by_year)
                          ? data.projects_by_year
                          : [0, 0, 0];
                        const maxVal = Math.max(...yearCounts, 1);

                        return (
                          <div className="d-flex flex-column gap-3">
                            <div className="d-flex align-items-end justify-content-around bg-light rounded-4 p-4" style={{ height: "160px" }}>
                              {yearLabels.map((yr, idx) => {
                                const count = yearCounts[idx] || 0;
                                const heightPercent = Math.max((count / maxVal) * 100, 12);
                                return (
                                  <div key={yr} className="d-flex flex-column align-items-center gap-2 h-100 justify-content-end" style={{ width: "24%" }}>
                                    <span className="fw-bold text-dark fs-2">{count}</span>
                                    <div
                                      className="w-100 rounded-3 position-relative shadow-sm"
                                      style={{
                                        height: `${heightPercent}%`,
                                        background:
                                          idx === 2
                                            ? "linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%)"
                                            : idx === 1
                                            ? "linear-gradient(180deg, #60a5fa 0%, #3b82f6 100%)"
                                            : "linear-gradient(180deg, #93c5fd 0%, #60a5fa 100%)",
                                        transition: "height 0.5s ease",
                                      }}
                                    ></div>
                                    <span className="text-muted fw-bold fs-1">{yr}</span>
                                  </div>
                                );
                              })}
                            </div>

                            <div className="d-flex justify-content-between align-items-center fs-2 px-2 pt-1 border-top">
                              <span className="text-muted">
                                Current Year Velocity: <strong className="text-primary">{yearCounts[2] || 0} projects</strong>
                              </span>
                              <span className="badge bg-success-subtle text-success rounded-pill px-2 py-1 fs-1">
                                Active Capacity
                              </span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>

                {/* Lifecycle Status & Platform Division */}
                <div className="col-12 col-lg-5">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-4 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h6 className="fw-bold text-dark mb-0">Portfolio Lifecycle Statistics</h6>
                        <span className="text-muted fs-1">Status distribution breakdown</span>
                      </div>
                      <span className="badge bg-success-subtle text-success rounded-pill px-2 py-1 fs-1 fw-bold">
                        {completionRate}% Delivered
                      </span>
                    </div>

                    {/* Stacked Progress Bar */}
                    <div className="mb-3">
                      <div className="progress rounded-pill overflow-hidden" style={{ height: "12px" }}>
                        <div
                          className="progress-bar bg-warning"
                          style={{ width: `${totalProjects > 0 ? (openProjects / totalProjects) * 100 : 0}%` }}
                          title={`In Development: ${openProjects}`}
                        ></div>
                        <div
                          className="progress-bar bg-purple"
                          style={{
                            width: `${totalProjects > 0 ? (testedProjects / totalProjects) * 100 : 0}%`,
                            background: "#9333ea",
                          }}
                          title={`QA Tested: ${testedProjects}`}
                        ></div>
                        <div
                          className="progress-bar bg-info"
                          style={{ width: `${totalProjects > 0 ? (givenProjects / totalProjects) * 100 : 0}%` }}
                          title={`Client Handoff: ${givenProjects}`}
                        ></div>
                        <div
                          className="progress-bar bg-success"
                          style={{ width: `${totalProjects > 0 ? (completedProjects / totalProjects) * 100 : 0}%` }}
                          title={`Delivered: ${completedProjects}`}
                        ></div>
                        <div
                          className="progress-bar bg-danger"
                          style={{ width: `${totalProjects > 0 ? (dumpProjects / totalProjects) * 100 : 0}%` }}
                          title={`Dumped: ${dumpProjects}`}
                        ></div>
                      </div>
                    </div>

                    {/* Status Legend Grid */}
                    <div className="row g-2 fs-1 mb-3">
                      <div className="col-6">
                        <div className="d-flex align-items-center justify-content-between p-2 rounded-2 bg-light">
                          <span className="text-muted d-flex align-items-center gap-1">
                            <span className="rounded-circle d-inline-block bg-warning" style={{ width: "8px", height: "8px" }}></span>
                            In Dev:
                          </span>
                          <strong className="text-dark">{openProjects} ({totalProjects > 0 ? Math.round((openProjects/totalProjects)*100) : 0}%)</strong>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="d-flex align-items-center justify-content-between p-2 rounded-2 bg-light">
                          <span className="text-muted d-flex align-items-center gap-1">
                            <span className="rounded-circle d-inline-block" style={{ width: "8px", height: "8px", background: "#9333ea" }}></span>
                            QA Ready:
                          </span>
                          <strong className="text-dark">{testedProjects} ({totalProjects > 0 ? Math.round((testedProjects/totalProjects)*100) : 0}%)</strong>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="d-flex align-items-center justify-content-between p-2 rounded-2 bg-light">
                          <span className="text-muted d-flex align-items-center gap-1">
                            <span className="rounded-circle d-inline-block bg-success" style={{ width: "8px", height: "8px" }}></span>
                            Delivered:
                          </span>
                          <strong className="text-dark">{completedProjects} ({completionRate}%)</strong>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="d-flex align-items-center justify-content-between p-2 rounded-2 bg-light">
                          <span className="text-muted d-flex align-items-center gap-1">
                            <span className="rounded-circle d-inline-block bg-danger" style={{ width: "8px", height: "8px" }}></span>
                            Dumped:
                          </span>
                          <strong className="text-dark">{dumpProjects} ({totalProjects > 0 ? Math.round((dumpProjects/totalProjects)*100) : 0}%)</strong>
                        </div>
                      </div>
                    </div>

                    {/* Platform Division: Web vs Mobile */}
                    <div className="pt-2 border-top">
                      <div className="d-flex justify-content-between align-items-center mb-1 fs-2">
                        <span className="fw-semibold text-dark">Platform Allocation</span>
                        <span className="text-muted fs-1">
                          <FaGlobe className="text-info me-1" /> Web ({data.projects_by_type?.website || 0}) vs <FaMobileAlt className="text-primary me-1 ms-2" /> App ({data.projects_by_type?.app || 0})
                        </span>
                      </div>
                      {(() => {
                        const totalTypes = (data.projects_by_type?.website || 0) + (data.projects_by_type?.app || 0);
                        const webPct = totalTypes > 0 ? Math.round(((data.projects_by_type?.website || 0) / totalTypes) * 100) : 50;
                        const appPct = 100 - webPct;
                        return (
                          <div className="progress rounded-pill" style={{ height: "8px" }}>
                            <div className="progress-bar bg-info" style={{ width: `${webPct}%` }} title={`Websites: ${webPct}%`}></div>
                            <div className="progress-bar bg-primary" style={{ width: `${appPct}%` }} title={`Mobile Apps: ${appPct}%`}></div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Source & Account Matrix Cards */}
              <div className="row g-4 mb-4">
                {/* N2N Solutions */}
                <div className="col-12 col-md-4">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-4 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h6 className="fw-bold text-dark mb-0">N2N Solutions</h6>
                        <span className="text-muted fs-1">Partner Channel Deliverables</span>
                      </div>
                      <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-1 fs-2 fw-bold">
                        {data.given_by?.n2n_solutions?.total || 0} Total
                      </span>
                    </div>

                    <div className="d-flex flex-column gap-2 mt-2">
                      <div className="d-flex justify-content-between fs-2 p-2 rounded-2 bg-light">
                        <span className="text-muted">In Progress / Open:</span>
                        <strong className="text-warning">{data.given_by?.n2n_solutions?.open || 0}</strong>
                      </div>
                      <div className="d-flex justify-content-between fs-2 p-2 rounded-2 bg-light">
                        <span className="text-muted">QA Tested & Ready:</span>
                        <strong className="text-purple" style={{ color: "#9333ea" }}>{data.given_by?.n2n_solutions?.tested || 0}</strong>
                      </div>
                      <div className="d-flex justify-content-between fs-2 p-2 rounded-2 bg-light">
                        <span className="text-muted">Client Delivered:</span>
                        <strong className="text-success">{data.given_by?.n2n_solutions?.completed || 0}</strong>
                      </div>
                      <div className="d-flex justify-content-between fs-2 p-2 rounded-2 bg-light">
                        <span className="text-muted">Dumped / On Hold:</span>
                        <strong className="text-danger">{data.given_by?.n2n_solutions?.dump || 0}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Personal Invoicing */}
                <div className="col-12 col-md-4">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-4 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h6 className="fw-bold text-dark mb-0">Personal Accounts</h6>
                        <span className="text-muted fs-1">Direct Client Retainers</span>
                      </div>
                      <span className="badge bg-info-subtle text-info rounded-pill px-3 py-1 fs-2 fw-bold">
                        {data.given_by?.personal?.total || 0} Total
                      </span>
                    </div>

                    <div className="d-flex flex-column gap-2 mt-2">
                      <div className="d-flex justify-content-between fs-2 p-2 rounded-2 bg-light">
                        <span className="text-muted">In Progress / Open:</span>
                        <strong className="text-warning">{data.given_by?.personal?.open || 0}</strong>
                      </div>
                      <div className="d-flex justify-content-between fs-2 p-2 rounded-2 bg-light">
                        <span className="text-muted">QA Tested & Ready:</span>
                        <strong className="text-purple" style={{ color: "#9333ea" }}>{data.given_by?.personal?.tested || 0}</strong>
                      </div>
                      <div className="d-flex justify-content-between fs-2 p-2 rounded-2 bg-light">
                        <span className="text-muted">Client Delivered:</span>
                        <strong className="text-success">{data.given_by?.personal?.completed || 0}</strong>
                      </div>
                      <div className="d-flex justify-content-between fs-2 p-2 rounded-2 bg-light">
                        <span className="text-muted">Dumped / On Hold:</span>
                        <strong className="text-danger">{data.given_by?.personal?.dump || 0}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Feature Addons */}
                <div className="col-12 col-md-4">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-4 bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h6 className="fw-bold text-dark mb-0">Addon Deliverables</h6>
                        <span className="text-muted fs-1">Feature Changes & Modules</span>
                      </div>
                      <span className="badge bg-success-subtle text-success rounded-pill px-3 py-1 fs-2 fw-bold">
                        {data.given_by?.addon?.total || 0} Total
                      </span>
                    </div>

                    <div className="d-flex flex-column gap-2 mt-2">
                      <div className="d-flex justify-content-between fs-2 p-2 rounded-2 bg-light">
                        <span className="text-muted">In Progress / Open:</span>
                        <strong className="text-warning">{data.given_by?.addon?.open || 0}</strong>
                      </div>
                      <div className="d-flex justify-content-between fs-2 p-2 rounded-2 bg-light">
                        <span className="text-muted">QA Tested & Ready:</span>
                        <strong className="text-purple" style={{ color: "#9333ea" }}>{data.given_by?.addon?.tested || 0}</strong>
                      </div>
                      <div className="d-flex justify-content-between fs-2 p-2 rounded-2 bg-light">
                        <span className="text-muted">Client Delivered:</span>
                        <strong className="text-success">{data.given_by?.addon?.completed || 0}</strong>
                      </div>
                      <div className="d-flex justify-content-between fs-2 p-2 rounded-2 bg-light">
                        <span className="text-muted">Dumped / On Hold:</span>
                        <strong className="text-danger">{data.given_by?.addon?.dump || 0}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Active Pipeline Queues (Websites vs Apps) */}
              <div className="card border-0 shadow-sm rounded-4 mb-4 bg-white overflow-hidden">
                <div className="card-header bg-white border-0 pt-4 px-4 pb-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
                  <div>
                    <h5 className="fw-bold mb-0">Active Project Pipeline</h5>
                    <p className="text-muted fs-2 mb-0">Live sprint queue of uncompleted deliverables</p>
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                        activeQueueTab === "websites" ? "btn-primary shadow-sm" : "btn-light"
                      }`}
                      onClick={() => setActiveQueueTab("websites")}
                    >
                      <FaGlobe className="me-1" /> Websites ({website.length})
                    </button>
                    <button
                      className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                        activeQueueTab === "apps" ? "btn-primary shadow-sm" : "btn-light"
                      }`}
                      onClick={() => setActiveQueueTab("apps")}
                    >
                      <FaMobileAlt className="me-1" /> Mobile Apps ({apps.length})
                    </button>
                  </div>
                </div>

                <div className="card-body p-0">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr className="fs-2 text-uppercase text-muted">
                          <th className="ps-4">Project Title</th>
                          <th>Platform</th>
                          <th>Client Source</th>
                          <th>Current Status</th>
                          <th>Delivery Target</th>
                          <th className="text-center pe-4">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(activeQueueTab === "websites" ? website : apps).map((pro) => (
                          <tr key={pro.id}>
                            <td className="ps-4">
                              <div className="fw-bold text-dark fs-2">{pro.project_title}</div>
                              <div className="fs-1 text-muted">
                                <span className="badge bg-light text-secondary border me-2">{pro.project_id}</span>
                                {pro.amount ? `₹${parseFloat(pro.amount).toLocaleString("en-IN")}` : "Custom Scope"}
                              </div>
                            </td>
                            <td>
                              <span className="badge bg-light text-dark border">
                                {pro.project_type === "Mobile App" ? (
                                  <><FaMobileAlt className="me-1 text-primary" /> App</>
                                ) : (
                                  <><FaGlobe className="me-1 text-info" /> Web</>
                                )}
                              </span>
                            </td>
                            <td>
                              <span className="badge bg-light text-dark border">{pro.givenBy || "Direct"}</span>
                            </td>
                            <td>
                              <span
                                className={`badge rounded-pill ${
                                  pro.status === "Open"
                                    ? "bg-warning-subtle text-warning"
                                    : pro.status === "Tested"
                                    ? "bg-purple-subtle text-purple"
                                    : "bg-info-subtle text-info"
                                }`}
                                style={pro.status === "Tested" ? { background: "#f3e8ff", color: "#9333ea" } : {}}
                              >
                                {pro.status}
                              </span>
                            </td>
                            <td className="text-muted fs-2">
                              {pro.delivery_date ? (
                                <span><FaCalendarAlt className="me-1" />{pro.delivery_date}</span>
                              ) : (
                                <span className="fst-italic">Ongoing Sprint</span>
                              )}
                            </td>
                            <td className="text-center pe-4">
                              <Link
                                to={`/user/projects/edit-details/${pro.id}`}
                                className="btn btn-light btn-sm rounded-3 px-2 py-1"
                                title="Open Deliverable Dossier"
                              >
                                <FaEye className="text-primary" />
                              </Link>
                            </td>
                          </tr>
                        ))}
                        {(activeQueueTab === "websites" ? website : apps).length === 0 && (
                          <tr>
                            <td colSpan="6" className="text-center py-5 text-muted fs-2">
                              No active deliverables in this pipeline queue.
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

export default Dashboard;
