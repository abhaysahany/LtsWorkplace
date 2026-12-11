import React, { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link, useParams } from "react-router-dom";
import {
  FaPuzzlePiece,
  FaArrowLeft,
  FaPrint,
  FaCopy,
  FaCheckCircle,
  FaCalendarAlt,
  FaRupeeSign,
  FaClock,
  FaBan,
  FaInfoCircle,
  FaFileAlt,
  FaShieldAlt,
  FaLayerGroup,
} from "react-icons/fa";
import toast from "react-hot-toast";
import { loadAddon } from "../../../services/AuthServices";
import { dateTemplate } from "../../../config";

const AddonData = () => {
  const params = useParams();
  const [addon, setAddon] = useState({});
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState("");

  const loadAddonData = async (id) => {
    setLoading(true);
    try {
      const response = await loadAddon(id);
      if (response?.data?.status == 200 && response.data.addon) {
        setAddon(response.data.addon);
        setContent(response.data.addon.points || "");
      } else {
        toast.error(response?.data?.message || "Failed to load addon data");
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      toast.error(error.response?.data?.message || "Failed to load addon data");
    }
  };

  useEffect(() => {
    if (params.id) {
      loadAddonData(params.id);
    }
  }, [params.id]);

  const handlePrint = () => {
    window.print();
  };

  const copyContentText = () => {
    const raw = (content || "").replace(/<[^>]*>?/gm, "").trim();
    if (!raw) {
      toast.error("No scope content to copy");
      return;
    }
    const fullDoc = `=== ERP ADDON SCOPE DOCUMENT ===
Project: ${addon.project_name || "N/A"}
Addon Ref ID: #${addon.id || params.id}
Valuation: ₹${parseFloat(addon.amount || 0).toLocaleString("en-IN")}
Status: ${addon.status || "N/A"}
Start Date: ${addon.start_date || "N/A"}
Close Date: ${addon.end_date || "N/A"}

SCOPE & DELIVERABLES:
${raw}
================================`;
    navigator.clipboard.writeText(fullDoc);
    toast.success("Full scope text copied to clipboard!");
  };

  const renderStatusBadge = (status) => {
    const st = (status || "").toLowerCase();
    if (st === "active" || st === "in progress" || st === "ongoing") {
      return (
        <span className="badge bg-success text-white fw-bold fs-2 px-3 py-1 rounded-pill d-inline-flex align-items-center gap-1">
          <FaClock size={11} /> {status || "Active"}
        </span>
      );
    }
    if (st === "completed" || st === "delivered" || st === "closed") {
      return (
        <span className="badge bg-primary text-white fw-bold fs-2 px-3 py-1 rounded-pill d-inline-flex align-items-center gap-1">
          <FaCheckCircle size={11} /> {status || "Completed"}
        </span>
      );
    }
    if (st === "cancelled" || st === "rejected") {
      return (
        <span className="badge bg-danger text-white fw-bold fs-2 px-3 py-1 rounded-pill d-inline-flex align-items-center gap-1">
          <FaBan size={11} /> {status || "Cancelled"}
        </span>
      );
    }
    return (
      <span className="badge bg-warning text-dark fw-bold fs-2 px-3 py-1 rounded-pill d-inline-flex align-items-center gap-1">
        <FaInfoCircle size={11} /> {status || "Pending"}
      </span>
    );
  };

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          {/* Header Banner */}
          <div className="card shadow-sm border-0 mb-4 overflow-hidden d-print-none" style={{ background: "linear-gradient(135deg, #4f46e5 0%, #1e1b4b 100%)" }}>
            <div className="card-body p-4 text-white">
              <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                <div className="d-flex align-items-center gap-3">
                  <Link
                    to="/project/addon-details"
                    className="btn btn-light bg-white bg-opacity-20 text-white border-0 rounded-circle p-2 d-flex align-items-center justify-content-center shadow-sm"
                    style={{ width: "42px", height: "42px" }}
                    title="Back to Addons"
                  >
                    <FaArrowLeft size={16} />
                  </Link>
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <h3 className="text-white mb-0 fw-bold">Addon Scope & Specifications</h3>
                      <span className="badge bg-white bg-opacity-25 text-white fw-semibold rounded-pill px-3 py-1 fs-2">
                        Ref #{addon.id || params.id}
                      </span>
                    </div>
                    <p className="text-white text-opacity-75 mb-0 fs-3 mt-1">
                      Technical scope sheet and deliverables outline for <strong className="text-white">{addon.project_name || "Loading..."}</strong>
                    </p>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <button
                    onClick={copyContentText}
                    className="btn btn-light btn-sm fw-semibold shadow-sm d-flex align-items-center gap-2"
                  >
                    <FaCopy /> Copy Scope
                  </button>
                  <button
                    onClick={handlePrint}
                    className="btn btn-outline-light btn-sm fw-semibold d-flex align-items-center gap-2"
                  >
                    <FaPrint /> Print Specification
                  </button>
                  <Link
                    to="/project/addon-details"
                    className="btn btn-warning btn-sm fw-semibold text-dark shadow-sm d-flex align-items-center gap-2"
                  >
                    <FaPuzzlePiece /> All Addons
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="card shadow-sm border-0 p-5 text-center">
              <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
              <h5 className="text-dark">Loading Specification Document...</h5>
            </div>
          ) : (
            <div className="row justify-content-center">
              <div className="col-12 col-xl-10">
                {/* ERP Formal Document Sheet */}
                <div className="card shadow border-0 rounded-3 overflow-hidden bg-white mb-4">
                  {/* Document Header Band */}
                  <div className="p-4 border-bottom bg-light">
                    <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <span className="badge bg-dark text-white text-uppercase tracking-wider px-2 py-1 fs-1">
                            ERP Statement of Work (SOW)
                          </span>
                          <span className="text-muted fs-2">Document ID: ADDON-SPEC-{addon.id || params.id}</span>
                        </div>
                        <h2 className="fw-bold text-dark mb-0">{addon.project_name || "Enterprise Addon Project"}</h2>
                      </div>

                      <div className="d-flex align-items-center gap-3">
                        <div className="text-md-end">
                          <span className="text-muted fs-1 text-uppercase fw-bold d-block">Deliverable Valuation</span>
                          <span className="fw-bold text-success fs-5">
                            ₹{parseFloat(addon.amount || 0).toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div>{renderStatusBadge(addon.status)}</div>
                      </div>
                    </div>
                  </div>

                  {/* Metadata Summary Grid */}
                  <div className="p-4 border-bottom bg-white">
                    <div className="row g-3">
                      <div className="col-12 col-sm-6 col-md-3">
                        <div className="p-3 bg-light rounded-2 border">
                          <span className="text-muted fs-1 text-uppercase fw-semibold d-flex align-items-center gap-1">
                            <FaCalendarAlt className="text-primary" /> Start Date
                          </span>
                          <span className="fw-bold text-dark fs-3 mt-1 d-block">
                            {dateTemplate(addon, "start_date")}
                          </span>
                        </div>
                      </div>

                      <div className="col-12 col-sm-6 col-md-3">
                        <div className="p-3 bg-light rounded-2 border">
                          <span className="text-muted fs-1 text-uppercase fw-semibold d-flex align-items-center gap-1">
                            <FaCalendarAlt className="text-secondary" /> Target Close Date
                          </span>
                          <span className="fw-bold text-dark fs-3 mt-1 d-block">
                            {dateTemplate(addon, "end_date")}
                          </span>
                        </div>
                      </div>

                      <div className="col-12 col-sm-6 col-md-3">
                        <div className="p-3 bg-light rounded-2 border">
                          <span className="text-muted fs-1 text-uppercase fw-semibold d-flex align-items-center gap-1">
                            <FaRupeeSign className="text-success" /> Commercial Value
                          </span>
                          <span className="fw-bold text-success fs-3 mt-1 d-block">
                            ₹{parseFloat(addon.amount || 0).toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>

                      <div className="col-12 col-sm-6 col-md-3">
                        <div className="p-3 bg-light rounded-2 border">
                          <span className="text-muted fs-1 text-uppercase fw-semibold d-flex align-items-center gap-1">
                            <FaShieldAlt className="text-info" /> Verification
                          </span>
                          <span className="fw-bold text-info fs-3 mt-1 d-block">
                            {addon.status || "Registered"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Document Body: Rendered Scope & Points */}
                  <div className="card-body p-4 p-md-5">
                    <div className="d-flex align-items-center gap-2 mb-4 pb-2 border-bottom">
                      <FaFileAlt style={{ color: "#4f46e5" }} size={20} />
                      <h4 className="fw-bold text-dark mb-0">Scope of Work & Technical Deliverables</h4>
                    </div>

                    {content ? (
                      <div
                        className="erp-scope-document-content p-4 rounded-3 border bg-light"
                        style={{
                          minHeight: "220px",
                          lineHeight: "1.7",
                          fontSize: "15px",
                          color: "#1e293b",
                        }}
                        dangerouslySetInnerHTML={{ __html: content }}
                      />
                    ) : (
                      <div className="text-center py-5 bg-light rounded-3 border">
                        <FaInfoCircle size={36} className="text-muted mb-2" />
                        <h5 className="text-dark">No Scope Notes Recorded</h5>
                        <p className="text-muted mb-0">Detailed specification points have not been configured for this addon.</p>
                      </div>
                    )}

                    {/* Delivery & Sign-off Checklist Block */}
                    <div className="mt-5 pt-4 border-top">
                      <h5 className="fw-bold text-dark mb-3">Milestone Delivery Verification</h5>
                      <div className="row g-3">
                        <div className="col-12 col-md-4">
                          <div className="d-flex align-items-start gap-2 p-3 border rounded-2 bg-light">
                            <FaCheckCircle className="text-success mt-1 flex-shrink-0" />
                            <div>
                              <strong className="d-block text-dark fs-2">Requirement Specification</strong>
                              <span className="text-muted fs-1">Scope documented & accepted</span>
                            </div>
                          </div>
                        </div>

                        <div className="col-12 col-md-4">
                          <div className="d-flex align-items-start gap-2 p-3 border rounded-2 bg-light">
                            <FaCheckCircle className="text-primary mt-1 flex-shrink-0" />
                            <div>
                              <strong className="d-block text-dark fs-2">Development & Integration</strong>
                              <span className="text-muted fs-1">Implemented per timeline</span>
                            </div>
                          </div>
                        </div>

                        <div className="col-12 col-md-4">
                          <div className="d-flex align-items-start gap-2 p-3 border rounded-2 bg-light">
                            <FaCheckCircle className="text-info mt-1 flex-shrink-0" />
                            <div>
                              <strong className="d-block text-dark fs-2">Quality Audit & Deployment</strong>
                              <span className="text-muted fs-1">Production ready release</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Document Footer */}
                  <div className="p-4 border-top bg-light d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3">
                    <span className="text-muted fs-1">
                      System Generated Specification • Lifeleads ERP Platform • Addon Reference #{addon.id || params.id}
                    </span>
                    <div className="d-flex align-items-center gap-2 d-print-none">
                      <Link
                        to="/project/addon-details"
                        className="btn btn-outline-secondary btn-sm px-3 fw-semibold"
                      >
                        Back to List
                      </Link>
                      <button
                        onClick={handlePrint}
                        className="btn btn-primary btn-sm px-3 fw-semibold shadow-sm d-flex align-items-center gap-2"
                      >
                        <FaPrint /> Print SOW
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default AddonData;
