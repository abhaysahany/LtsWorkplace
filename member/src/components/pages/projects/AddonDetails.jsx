import React, { useEffect, useState, useMemo } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import {
  FaPuzzlePiece,
  FaSearch,
  FaFilter,
  FaFileExport,
  FaSyncAlt,
  FaEye,
  FaCalendarAlt,
  FaRupeeSign,
  FaCheckCircle,
  FaClock,
  FaBan,
  FaExternalLinkAlt,
  FaList,
  FaThLarge,
  FaLayerGroup,
  FaInfoCircle,
} from "react-icons/fa";
import toast from "react-hot-toast";
import { getAllAddons } from "../../../services/AuthServices";
import { dateTemplate } from "../../../config";

const AddonDetails = () => {
  const [addons, setAddons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [viewMode, setViewMode] = useState("table"); // 'table' | 'grid'

  // Quick Scope Modal
  const [activeAddon, setActiveAddon] = useState(null);
  const [showScopeModal, setShowScopeModal] = useState(false);

  const fetchAddons = async () => {
    try {
      setLoading(true);
      const response = await getAllAddons();
      if (response?.data?.data) {
        setAddons(response.data.data);
      } else if (Array.isArray(response.data)) {
        setAddons(response.data);
      }
      setLoading(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load addons data");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddons();
  }, []);

  // Filtered addons
  const filteredAddons = useMemo(() => {
    return addons.filter((item) => {
      const q = searchTerm.toLowerCase().trim();
      const matchSearch =
        !q ||
        (item.project_name && item.project_name.toLowerCase().includes(q)) ||
        (item.amount && item.amount.toString().includes(q)) ||
        (item.points && item.points.toLowerCase().includes(q)) ||
        (item.status && item.status.toLowerCase().includes(q));

      const matchStatus =
        statusFilter === "All" ||
        (item.status && item.status.toLowerCase() === statusFilter.toLowerCase());

      return matchSearch && matchStatus;
    });
  }, [addons, searchTerm, statusFilter]);

  // KPI Metrics
  const metrics = useMemo(() => {
    const total = addons.length;
    let totalCost = 0;
    let active = 0;
    let completed = 0;

    addons.forEach((a) => {
      const amt = parseFloat(a.amount) || 0;
      totalCost += amt;
      const st = (a.status || "").toLowerCase();
      if (st === "active" || st === "in progress" || st === "ongoing") {
        active++;
      } else if (st === "completed" || st === "delivered") {
        completed++;
      }
    });

    return { total, totalCost, active, completed };
  }, [addons]);

  // Export CSV
  const exportCSV = () => {
    if (!filteredAddons.length) {
      toast.error("No records to export");
      return;
    }
    const headers = ["ID", "Project Name", "Amount (INR)", "Start Date", "Close Date", "Status"];
    const rows = filteredAddons.map((a) => [
      a.id,
      `"${(a.project_name || "").replace(/"/g, '""')}"`,
      a.amount || 0,
      `"${a.start_date || ""}"`,
      `"${a.end_date || ""}"`,
      `"${a.status || ""}"`,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ERP_Addons_Summary_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Addons exported successfully!");
  };

  // Status Badge Formatter
  const renderStatusBadge = (status) => {
    const st = (status || "").toLowerCase();
    if (st === "active" || st === "in progress" || st === "ongoing") {
      return (
        <span className="badge bg-success-subtle text-success fw-bold fs-2 px-2 py-1 rounded-pill d-inline-flex align-items-center gap-1">
          <FaClock size={11} /> {status || "Active"}
        </span>
      );
    }
    if (st === "completed" || st === "delivered" || st === "closed") {
      return (
        <span className="badge bg-primary-subtle text-primary fw-bold fs-2 px-2 py-1 rounded-pill d-inline-flex align-items-center gap-1">
          <FaCheckCircle size={11} /> {status || "Completed"}
        </span>
      );
    }
    if (st === "cancelled" || st === "rejected" || st === "dropped") {
      return (
        <span className="badge bg-danger-subtle text-danger fw-bold fs-2 px-2 py-1 rounded-pill d-inline-flex align-items-center gap-1">
          <FaBan size={11} /> {status || "Cancelled"}
        </span>
      );
    }
    return (
      <span className="badge bg-warning-subtle text-warning fw-bold fs-2 px-2 py-1 rounded-pill d-inline-flex align-items-center gap-1">
        <FaInfoCircle size={11} /> {status || "Pending"}
      </span>
    );
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* ERP Top Header Banner */}
          <div className="card shadow-sm border-0 mb-4 overflow-hidden" style={{ background: "linear-gradient(135deg, #4f46e5 0%, #1e1b4b 100%)" }}>
            <div className="card-body p-4 text-white">
              <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="d-flex align-items-center justify-content-center bg-white bg-opacity-20 rounded-3 p-3 shadow-sm"
                    style={{ backdropFilter: "blur(10px)", width: "54px", height: "54px" }}
                  >
                    <FaPuzzlePiece size={26} className="text-white" />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <h3 className="text-white mb-0 fw-bold">Project Addons & Deliverables</h3>
                      <span className="badge bg-white bg-opacity-25 text-white fw-semibold rounded-pill px-3 py-1 fs-2">
                        ERP Scope Matrix
                      </span>
                    </div>
                    <p className="text-white text-opacity-75 mb-0 fs-3 mt-1">
                      Tracking custom feature extensions, milestone scopes, financials and delivery timelines.
                    </p>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <button
                    onClick={exportCSV}
                    className="btn btn-light btn-sm fw-semibold shadow-sm d-flex align-items-center gap-2"
                  >
                    <FaFileExport /> Export CSV
                  </button>
                  <button
                    onClick={fetchAddons}
                    className="btn btn-outline-light btn-sm fw-semibold d-flex align-items-center gap-2"
                  >
                    <FaSyncAlt className={loading ? "fa-spin" : ""} /> Refresh
                  </button>
                  <Link
                    to="/project/projects-details"
                    className="btn btn-warning btn-sm fw-semibold text-dark shadow-sm d-flex align-items-center gap-2"
                  >
                    <FaExternalLinkAlt /> Project Directory
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* ERP KPI Metric Stats Row */}
          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-3 h-100 border-start border-4 border-indigo" style={{ borderLeftColor: "#4f46e5" }}>
                <div className="card-body p-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <span className="text-muted fs-2 text-uppercase fw-semibold tracking-wider">Total Addons</span>
                      <h4 className="fw-bold mb-0 text-dark mt-1">{metrics.total}</h4>
                      <span className="fs-1 text-primary fw-medium">All Deliverables</span>
                    </div>
                    <div className="p-3 rounded-circle" style={{ backgroundColor: "#e0e7ff", color: "#4f46e5" }}>
                      <FaPuzzlePiece size={22} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-3 h-100 border-start border-4 border-success">
                <div className="card-body p-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <span className="text-muted fs-2 text-uppercase fw-semibold tracking-wider">Total Valuation</span>
                      <h4 className="fw-bold mb-0 text-dark mt-1">₹{metrics.totalCost.toLocaleString("en-IN")}</h4>
                      <span className="fs-1 text-success fw-medium">Cumulative Addon Value</span>
                    </div>
                    <div className="p-3 bg-success-subtle text-success rounded-circle">
                      <FaRupeeSign size={22} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-3 h-100 border-start border-4 border-warning">
                <div className="card-body p-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <span className="text-muted fs-2 text-uppercase fw-semibold tracking-wider">In Progress</span>
                      <h4 className="fw-bold mb-0 text-dark mt-1">{metrics.active}</h4>
                      <span className="fs-1 text-warning fw-medium">Active Milestones</span>
                    </div>
                    <div className="p-3 bg-warning-subtle text-warning rounded-circle">
                      <FaClock size={22} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <div className="card border-0 shadow-sm rounded-3 h-100 border-start border-4 border-primary">
                <div className="card-body p-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <span className="text-muted fs-2 text-uppercase fw-semibold tracking-wider">Delivered</span>
                      <h4 className="fw-bold mb-0 text-dark mt-1">{metrics.completed}</h4>
                      <span className="fs-1 text-primary fw-medium">Closed & Verified</span>
                    </div>
                    <div className="p-3 bg-primary-subtle text-primary rounded-circle">
                      <FaCheckCircle size={22} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ERP Filter & Search Bar */}
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-body p-3">
              <div className="row g-3 align-items-center">
                <div className="col-12 col-md-6">
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <FaSearch />
                    </span>
                    <input
                      type="text"
                      className="form-control bg-light border-start-0 ps-0"
                      placeholder="Search by project name, cost, or scope keywords..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                      <button
                        className="btn btn-light border"
                        type="button"
                        onClick={() => setSearchTerm("")}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                <div className="col-6 col-md-3">
                  <div className="d-flex align-items-center gap-2">
                    <FaFilter className="text-muted fs-2 d-none d-sm-block" />
                    <select
                      className="form-select form-select-sm bg-light"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="All">All Statuses</option>
                      <option value="active">Active / Ongoing</option>
                      <option value="completed">Completed</option>
                      <option value="inactive">Pending / Inactive</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="col-6 col-md-3 d-flex justify-content-end align-items-center gap-2">
                  <div className="btn-group btn-group-sm p-1 bg-light rounded-pill border">
                    <button
                      className={`btn rounded-pill px-3 py-1 ${viewMode === "table" ? "btn-primary" : "btn-light text-muted"}`}
                      onClick={() => setViewMode("table")}
                      title="Table View"
                    >
                      <FaList size={13} />
                    </button>
                    <button
                      className={`btn rounded-pill px-3 py-1 ${viewMode === "grid" ? "btn-primary" : "btn-light text-muted"}`}
                      onClick={() => setViewMode("grid")}
                      title="Milestone Cards Grid"
                    >
                      <FaThLarge size={13} />
                    </button>
                  </div>
                  <span className="badge bg-primary-subtle text-primary fs-2 px-2 py-1 rounded">
                    {filteredAddons.length} Records
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content: Table View or Grid View */}
          {viewMode === "table" ? (
            <div className="card shadow-sm border-0">
              <div className="card-body p-0">
                <div className="table-responsive">
                  <DataTable
                    value={filteredAddons}
                    loading={loading}
                    paginator
                    rows={10}
                    rowsPerPageOptions={[10, 25, 50]}
                    dataKey="id"
                    stripedRows
                    emptyMessage="No project addon records found matching criteria."
                    tableStyle={{ minWidth: "65rem" }}
                  >
                    <Column
                      header="S.No"
                      style={{ width: "60px", textAlign: "center" }}
                      body={(rowData, { rowIndex }) => (
                        <span className="badge bg-light text-muted fw-bold border">
                          {rowIndex + 1}
                        </span>
                      )}
                    />

                    {/* Project Name */}
                    <Column
                      header="Project Associated"
                      style={{ minWidth: "220px" }}
                      body={(rowData) => (
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm"
                            style={{ backgroundColor: "#4f46e5", width: "36px", height: "36px", fontSize: "14px", flexShrink: 0 }}
                          >
                            {(rowData.project_name || "A").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="fw-bold text-dark fs-3">
                              {rowData.project_name || "Unnamed Project"}
                            </div>
                            <span className="badge bg-secondary-subtle text-secondary fs-1 px-2 py-0 rounded">
                              Addon Ref #{rowData.id}
                            </span>
                          </div>
                        </div>
                      )}
                    />

                    {/* Cost / Valuation */}
                    <Column
                      header="Cost / Valuation"
                      style={{ minWidth: "150px" }}
                      body={(rowData) => (
                        <div className="d-flex align-items-center gap-1">
                          <span className="badge bg-success-subtle text-success fs-3 fw-bold px-3 py-1 rounded">
                            ₹{parseFloat(rowData.amount || 0).toLocaleString("en-IN")}
                          </span>
                        </div>
                      )}
                    />

                    {/* Timeline (Start & End Date) */}
                    <Column
                      header="Delivery Timeline"
                      style={{ minWidth: "200px" }}
                      body={(rowData) => (
                        <div className="d-flex flex-column gap-1">
                          <div className="d-flex align-items-center gap-1 fs-2 text-dark">
                            <FaCalendarAlt size={12} className="text-primary" />
                            <span className="fw-medium">Start:</span> {dateTemplate(rowData, "start_date")}
                          </div>
                          <div className="d-flex align-items-center gap-1 fs-2 text-muted">
                            <FaCalendarAlt size={12} className="text-secondary" />
                            <span className="fw-medium">Target:</span> {dateTemplate(rowData, "end_date")}
                          </div>
                        </div>
                      )}
                    />

                    {/* Status */}
                    <Column
                      header="Status"
                      style={{ minWidth: "130px" }}
                      body={(rowData) => renderStatusBadge(rowData.status)}
                    />

                    {/* Scope & Points Peek */}
                    <Column
                      header="Scope Preview"
                      style={{ minWidth: "180px" }}
                      body={(rowData) => {
                        const rawText = (rowData.points || "").replace(/<[^>]*>?/gm, "").trim();
                        return (
                          <div className="text-muted fs-2 text-truncate" style={{ maxWidth: "200px" }} title={rawText || "No scope text"}>
                            {rawText || <span className="fst-italic">No scope notes</span>}
                          </div>
                        );
                      }}
                    />

                    {/* Actions */}
                    <Column
                      header="Actions"
                      style={{ minWidth: "160px", textAlign: "center" }}
                      body={(rowData) => (
                        <div className="d-flex align-items-center justify-content-center gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 px-2 py-1"
                            onClick={() => {
                              setActiveAddon(rowData);
                              setShowScopeModal(true);
                            }}
                            title="Quick Preview Scope"
                          >
                            <FaEye size={12} />
                            <span className="fs-1 fw-semibold">Quick View</span>
                          </button>

                          <Link
                            to={`/projects/addon-points/${rowData.id}`}
                            className="btn btn-sm btn-primary d-flex align-items-center gap-1 px-2 py-1 shadow-sm"
                            title="Full Scope Document"
                          >
                            <FaExternalLinkAlt size={11} />
                            <span className="fs-1 fw-semibold">Scope Doc</span>
                          </Link>
                        </div>
                      )}
                    />
                  </DataTable>
                </div>
              </div>
            </div>
          ) : (
            /* ERP Milestone Cards Grid View */
            <div className="row g-3">
              {filteredAddons.length === 0 ? (
                <div className="col-12">
                  <div className="card border-0 shadow-sm p-5 text-center">
                    <FaPuzzlePiece size={48} className="text-muted mx-auto mb-3 opacity-50" />
                    <h5 className="text-dark">No Addons Found</h5>
                    <p className="text-muted mb-0">Try changing your search query or filters.</p>
                  </div>
                </div>
              ) : (
                filteredAddons.map((item) => (
                  <div key={item.id} className="col-12 col-md-6 col-xl-4">
                    <div className="card border-0 shadow-sm rounded-3 h-100 hover-shadow transition-all">
                      <div className="card-header bg-white border-bottom p-3 d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="text-white rounded-3 d-flex align-items-center justify-content-center fw-bold shadow-sm"
                            style={{ backgroundColor: "#4f46e5", width: "36px", height: "36px" }}
                          >
                            {(item.project_name || "A").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h5 className="mb-0 fw-bold text-dark fs-3 text-truncate" style={{ maxWidth: "180px" }}>
                              {item.project_name || "Unnamed Project"}
                            </h5>
                            <span className="badge bg-light text-muted border fs-1">Addon #{item.id}</span>
                          </div>
                        </div>

                        <div>{renderStatusBadge(item.status)}</div>
                      </div>

                      <div className="card-body p-3">
                        <div className="d-flex align-items-center justify-content-between bg-light p-2 rounded-2 mb-3 border">
                          <span className="text-muted fs-1 text-uppercase fw-semibold">Addon Valuation</span>
                          <span className="fw-bold text-success fs-4">
                            ₹{parseFloat(item.amount || 0).toLocaleString("en-IN")}
                          </span>
                        </div>

                        <div className="row g-2 mb-3">
                          <div className="col-6">
                            <div className="p-2 border rounded-2 bg-light">
                              <span className="fs-1 text-muted d-block mb-1">Start Date</span>
                              <span className="fw-semibold text-dark fs-2">{dateTemplate(item, "start_date")}</span>
                            </div>
                          </div>
                          <div className="col-6">
                            <div className="p-2 border rounded-2 bg-light">
                              <span className="fs-1 text-muted d-block mb-1">Target Close</span>
                              <span className="fw-semibold text-dark fs-2">{dateTemplate(item, "end_date")}</span>
                            </div>
                          </div>
                        </div>

                        {item.points && (
                          <div className="p-2 bg-light border rounded-2">
                            <span className="fs-1 text-uppercase fw-bold text-muted d-block mb-1">Scope Preview</span>
                            <div
                              className="text-muted fs-2 text-truncate"
                              style={{ maxHeight: "40px" }}
                            >
                              {(item.points || "").replace(/<[^>]*>?/gm, "")}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="card-footer bg-white border-top p-3 d-flex align-items-center justify-content-between">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 px-3"
                          onClick={() => {
                            setActiveAddon(item);
                            setShowScopeModal(true);
                          }}
                        >
                          <FaEye size={12} /> Quick View
                        </button>
                        <Link
                          to={`/projects/addon-points/${item.id}`}
                          className="btn btn-sm btn-primary d-flex align-items-center gap-1 px-3"
                        >
                          <FaExternalLinkAlt size={11} /> Scope Document
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Quick Scope Modal */}
          <Dialog
            visible={showScopeModal}
            onHide={() => setShowScopeModal(false)}
            header={
              <div className="d-flex align-items-center gap-2">
                <FaPuzzlePiece style={{ color: "#4f46e5" }} size={20} />
                <span className="fw-bold fs-4">
                  Addon Scope — {activeAddon?.project_name || "Project"}
                </span>
              </div>
            }
            style={{ width: "95vw", maxWidth: "700px" }}
            breakpoints={{ "960px": "75vw", "640px": "95vw" }}
            modal
          >
            {activeAddon && (
              <div className="pt-2">
                <div className="d-flex align-items-center justify-content-between p-3 mb-3 rounded-3" style={{ backgroundColor: "#e0e7ff" }}>
                  <div>
                    <span className="badge bg-dark text-white mb-1">Addon Ref #{activeAddon.id}</span>
                    <h5 className="mb-0 fw-bold" style={{ color: "#1e1b4b" }}>{activeAddon.project_name}</h5>
                  </div>
                  <div className="text-end">
                    <span className="badge bg-success text-white fs-3 px-3 py-1">
                      ₹{parseFloat(activeAddon.amount || 0).toLocaleString("en-IN")}
                    </span>
                    <div className="mt-1">{renderStatusBadge(activeAddon.status)}</div>
                  </div>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <div className="p-2 border rounded bg-light">
                      <span className="text-muted fs-1 text-uppercase fw-semibold d-block">Start Date</span>
                      <span className="fw-semibold text-dark fs-2">{dateTemplate(activeAddon, "start_date")}</span>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-2 border rounded bg-light">
                      <span className="text-muted fs-1 text-uppercase fw-semibold d-block">Target Close Date</span>
                      <span className="fw-semibold text-dark fs-2">{dateTemplate(activeAddon, "end_date")}</span>
                    </div>
                  </div>
                </div>

                <div className="border rounded-3 p-3 bg-white shadow-sm mb-3">
                  <h6 className="fw-bold text-dark mb-3 border-bottom pb-2">
                    Scope of Deliverables & Requirements
                  </h6>
                  {activeAddon.points ? (
                    <div
                      className="erp-scope-content p-2"
                      style={{ maxHeight: "350px", overflowY: "auto" }}
                      dangerouslySetInnerHTML={{ __html: activeAddon.points }}
                    />
                  ) : (
                    <p className="text-muted fst-italic mb-0">No scope specification recorded for this addon.</p>
                  )}
                </div>

                <div className="d-flex justify-content-end gap-2 pt-2 border-top">
                  <button
                    type="button"
                    className="btn btn-light px-4"
                    onClick={() => setShowScopeModal(false)}
                  >
                    Close
                  </button>
                  <Link
                    to={`/projects/addon-points/${activeAddon.id}`}
                    className="btn btn-primary px-4 d-flex align-items-center gap-2"
                  >
                    <FaExternalLinkAlt size={12} /> Open Full Document View
                  </Link>
                </div>
              </div>
            )}
          </Dialog>
        </div>
      </div>
    </MainLayout>
  );
};

export default AddonDetails;
