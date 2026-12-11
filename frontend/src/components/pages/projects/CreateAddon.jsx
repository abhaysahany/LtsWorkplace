import React, { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import MainLayout from "../layouts/MainLayout";
import { createNewAddno, getAllProjects } from "../../../services/AuthServices";
import { Link, useNavigate } from "react-router-dom";
import JoditEditor from "jodit-react";
import {
  FaPuzzlePiece,
  FaArrowLeft,
  FaFolder,
  FaRupeeSign,
  FaCalendarAlt,
  FaCheckCircle,
  FaListUl,
  FaInfoCircle,
} from "react-icons/fa";
import toast from "react-hot-toast";

const CreateAddon = ({ placeholder }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const editor = useRef(null);
  const [content, setContent] = useState("");

  const config = useMemo(
    () => ({
      readonly: false,
      placeholder: placeholder || "Define scope alterations, deliverables, change request items...",
      height: 260,
    }),
    [placeholder]
  );

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    setError,
    reset,
    setValue,
  } = useForm({
    defaultValues: {
      project_id: "",
      amount: "",
      start_date: new Date().toISOString().split("T")[0],
      end_date: "",
      addon_points: "",
    },
  });

  const watchedProjectId = watch("project_id");
  const watchedAmount = watch("amount");
  const watchedStartDate = watch("start_date");
  const watchedEndDate = watch("end_date");

  const selectedProjectObj = useMemo(() => {
    return projects.find((p) => String(p.id) === String(watchedProjectId));
  }, [projects, watchedProjectId]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await getAllProjects();
      if (response.data && response.data.data) {
        setProjects(response.data.data);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const onSubmit = async (data) => {
    try {
      const response = await createNewAddno({ ...data, addon_points: content });
      if (response.data && (response.data.status === 201 || response.data.status === 200)) {
        toast.success(response.data.message || "Addon created successfully!");
        reset();
        navigate("/user/projects/addon-details");
      } else {
        toast.error("Addon Creation Failed");
      }
    } catch (error) {
      if (error.response?.data?.errors) {
        const errs = error.response.data.errors;
        Object.keys(errs).forEach((field) => {
          setError(field, { message: errs[field][0] });
        });
        toast.error("Please correct validation errors");
      } else {
        toast.error(error.response?.data?.message || "Addon Creation Failed");
      }
    }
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
                    <FaPuzzlePiece className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Addon Scope Provisioning</h4>
                      <span className="badge bg-primary px-2 py-1 fs-1 rounded-pill">ERP Scope</span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Link additional features, scope change requests & extra budget deliverables to a parent project
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/user/projects/addon-details"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaArrowLeft className="fs-1" /> Addon Ledger
                  </Link>
                  <Link
                    to="/user/projects/project-details"
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaFolder className="fs-1 text-primary" /> Portfolio
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {/* Form Column */}
            <div className="col-12 col-xl-8">
              <form onSubmit={handleSubmit(onSubmit)}>
                {/* 1. Project Association & Commercials */}
                <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
                  <div className="card-header bg-white py-3 px-4 border-bottom">
                    <h6 className="fw-bold mb-0 text-dark">Parent Project & Commercial Terms</h6>
                    <small className="text-muted">Select target project and assign additional budget allocation</small>
                  </div>

                  <div className="card-body p-4">
                    <div className="row g-3">
                      {/* Parent Project */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Parent Project <span className="text-danger">*</span>
                        </label>
                        <select
                          className={`form-select bg-light border ${errors.project_id ? "is-invalid" : ""}`}
                          {...register("project_id", {
                            required: "Please select a parent project",
                          })}
                        >
                          <option value="">Select Target Project</option>
                          {projects.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} (Valuation: ₹{Number(p.amount || 0).toLocaleString("en-IN")})
                            </option>
                          ))}
                        </select>
                        {errors.project_id && (
                          <div className="text-danger fs-1 mt-1">{errors.project_id.message}</div>
                        )}
                      </div>

                      {/* Addon Cost Amount */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Addon Cost (₹) <span className="text-danger">*</span>
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light border-end-0 text-muted">
                            <FaRupeeSign />
                          </span>
                          <input
                            type="number"
                            step="any"
                            {...register("amount", {
                              required: "Addon amount is required",
                              min: { value: 0, message: "Must be positive" },
                            })}
                            className={`form-control border-start-0 ps-0 ${errors.amount ? "is-invalid" : ""}`}
                            placeholder="e.g. 15000"
                          />
                        </div>
                        {errors.amount && (
                          <div className="text-danger fs-1 mt-1">{errors.amount.message}</div>
                        )}
                      </div>

                      {/* Start Date */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Addon Start Schedule <span className="text-danger">*</span>
                        </label>
                        <input
                          type="date"
                          {...register("start_date", { required: "Start date is required" })}
                          className={`form-control bg-light border ${errors.start_date ? "is-invalid" : ""}`}
                        />
                      </div>

                      {/* End Date */}
                      <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold text-dark fs-2 mb-1">
                          Addon Delivery Target <span className="text-danger">*</span>
                        </label>
                        <input
                          type="date"
                          {...register("end_date", { required: "End date is required" })}
                          className={`form-control bg-light border ${errors.end_date ? "is-invalid" : ""}`}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Rich Text Scope & Specifications */}
                <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
                  <div className="card-header bg-white py-3 px-4 border-bottom">
                    <h6 className="fw-bold mb-0 text-dark">Scope Specifications & Deliverables</h6>
                    <small className="text-muted">Document change request items, technical dependencies and acceptance criteria</small>
                  </div>

                  <div className="card-body p-4">
                    <JoditEditor
                      ref={editor}
                      value={content}
                      config={config}
                      tabIndex={1}
                      onBlur={(newContent) => {
                        setContent(newContent);
                        setValue("addon_points", newContent);
                      }}
                      onChange={(newContent) => {
                        setContent(newContent);
                        setValue("addon_points", newContent);
                      }}
                    />
                  </div>
                </div>

                {/* Form Action Controls */}
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white d-flex flex-row align-items-center justify-content-between">
                  <button
                    type="button"
                    onClick={() => {
                      reset();
                      setContent("");
                    }}
                    className="btn btn-light text-muted px-3 rounded-pill"
                  >
                    Clear
                  </button>

                  <div className="d-flex align-items-center gap-2">
                    <Link
                      to="/user/projects/addon-details"
                      className="btn btn-outline-secondary px-4 rounded-pill"
                    >
                      Cancel
                    </Link>
                    <button
                      type="submit"
                      className="btn btn-primary px-4 rounded-pill shadow-sm d-flex align-items-center gap-2"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm" role="status"></span>
                          Provisioning...
                        </>
                      ) : (
                        <>
                          <FaCheckCircle /> Provision Addon
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Preview Column */}
            <div className="col-12 col-xl-4">
              <div className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
                <div
                  className="p-4 text-white"
                  style={{ background: "linear-gradient(135deg, #4338ca 0%, #3730a3 100%)" }}
                >
                  <span className="badge bg-white text-primary rounded-pill px-3 py-1 mb-2 fw-semibold">
                    Addon Change Request
                  </span>
                  <h5 className="fw-bold text-white mb-1">
                    {selectedProjectObj ? selectedProjectObj.name : "Target Project Pending"}
                  </h5>
                  <p className="text-white-50 fs-2 mb-3">
                    {selectedProjectObj?.domain || "Domain unassigned"}
                  </p>

                  <div className="p-3 rounded-3" style={{ background: "rgba(255, 255, 255, 0.12)" }}>
                    <small className="text-white-50 d-block fs-1">Addon Valuation</small>
                    <h3 className="fw-bold text-white mb-0 font-monospace">
                      ₹{Number(watchedAmount || 0).toLocaleString("en-IN")}
                    </h3>
                  </div>
                </div>

                <div className="card-body p-4 bg-white">
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-muted fs-2">Start Schedule</span>
                    <span className="fw-semibold text-dark fs-2">{watchedStartDate || "Immediate"}</span>
                  </div>
                  <div className="d-flex justify-content-between py-2 border-bottom">
                    <span className="text-muted fs-2">Delivery Target</span>
                    <span className="fw-semibold text-dark fs-2">{watchedEndDate || "Open Milestone"}</span>
                  </div>
                  <div className="d-flex justify-content-between py-2">
                    <span className="text-muted fs-2">Initial Status</span>
                    <span className="badge bg-warning-subtle text-warning">Pending Execution</span>
                  </div>
                </div>
              </div>

              {/* Protocol info */}
              <div className="card border-0 shadow-sm rounded-4 p-4 bg-light" style={{ border: "1px dashed #cbd5e1" }}>
                <h6 className="fw-bold text-dark mb-2 d-flex align-items-center gap-2">
                  <FaInfoCircle className="text-primary" /> ERP Addon Protocol
                </h6>
                <p className="text-muted fs-2 mb-0">
                  Addons are tracked separately from base project financials, allowing granular billing, milestone reviews, and customer sign-offs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default CreateAddon;
