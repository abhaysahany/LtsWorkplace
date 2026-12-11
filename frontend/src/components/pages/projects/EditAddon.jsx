import React, { useEffect, useMemo, useRef, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link, useParams } from "react-router-dom";
import JoditEditor from "jodit-react";
import { useForm } from "react-hook-form";
import {
  getAllProjects,
  loadAddon,
  updateAddonData,
  updateAddonStatus,
} from "../../../services/AuthServices";
import {
  FaPuzzlePiece,
  FaArrowLeft,
  FaRupeeSign,
  FaSave,
  FaEdit,
  FaClock,
  FaCheckCircle,
} from "react-icons/fa";
import toast from "react-hot-toast";

const EditAddon = ({ placeholder }) => {
  const { addonid } = useParams();
  const [addon, setAddon] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addonStatus, setAddonStatus] = useState("Pending");
  const [content, setContent] = useState("");
  const editor = useRef(null);

  const config = useMemo(
    () => ({
      readonly: false,
      placeholder: placeholder || "Define scope alterations, deliverables...",
      height: 280,
    }),
    [placeholder]
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm();

  const fetchProjects = async () => {
    try {
      const res = await getAllProjects();
      if (res.data && res.data.data) {
        setProjects(res.data.data);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const loadAddonData = async () => {
    try {
      setLoading(true);
      const res = await loadAddon(addonid);
      if (res.data && res.data.status === 200) {
        const a = res.data.addon;
        setAddon(a);
        setAddonStatus(a.status || "Pending");
        setContent(a.addon_points || "");
        reset({
          project_id: a.project_id || "",
          amount: a.amount || "",
          start_date: a.start_date || "",
          end_date: a.end_date || "",
        });
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load addon");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
    loadAddonData();
  }, [addonid]);

  const changeStatus = async (status) => {
    try {
      const res = await updateAddonStatus(status, addonid);
      if (res.data && res.data.status === 200) {
        setAddonStatus(status);
        toast.success(`Addon status updated to ${status}`);
      }
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, status: addonStatus, addon_points: content };
      const response = await updateAddonData(payload, addonid);
      if (response.data && (response.data.status === 200 || response.data.status === 201)) {
        toast.success("Addon updated successfully!");
        loadAddonData();
      } else {
        toast.error("Failed to update addon");
      }
    } catch (err) {
      toast.error("Error updating addon");
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="body-wrapper">
          <div className="container-fluid py-5 text-center">
            <div className="spinner-border text-primary mx-auto mb-3" role="status"></div>
            <p className="text-muted">Loading addon details...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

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
                    <FaEdit className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">
                        Edit Addon #{addonid} — {addon?.project_name || addon?.project?.name}
                      </h4>
                      <span className="badge bg-primary px-2 py-1 fs-1 rounded-pill">{addonStatus}</span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Valuation: ₹{Number(addon?.amount || 0).toLocaleString("en-IN")} | Target: {addon?.end_date || "Open"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <div className="dropdown">
                    <button
                      className="btn btn-sm btn-outline-light dropdown-toggle rounded-pill px-3"
                      type="button"
                      data-bs-toggle="dropdown"
                    >
                      Status: {addonStatus}
                    </button>
                    <ul className="dropdown-menu shadow border-0 rounded-3">
                      <li><button className="dropdown-item fs-2 text-warning" onClick={() => changeStatus("Pending")}>⏳ Pending</button></li>
                      <li><button className="dropdown-item fs-2 text-success" onClick={() => changeStatus("Completed")}>✓ Completed</button></li>
                      <li><button className="dropdown-item fs-2 text-danger" onClick={() => changeStatus("Cancelled")}>✕ Cancelled</button></li>
                    </ul>
                  </div>

                  <Link
                    to="/user/projects/addon-details"
                    className="btn btn-sm btn-light rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaArrowLeft className="fs-1 me-1" /> Ledger
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Edit Form */}
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="card border-0 shadow-sm rounded-4 mb-4">
              <div className="card-body p-4">
                <h6 className="fw-bold text-dark mb-3">Addon Scope Parameters</h6>
                <div className="row g-3 mb-4">
                  <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold text-dark fs-2 mb-1">Parent Project</label>
                    <select className="form-select bg-light border" {...register("project_id", { required: true })}>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold text-dark fs-2 mb-1">Addon Cost (₹)</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0 text-muted">
                        <FaRupeeSign />
                      </span>
                      <input
                        type="number"
                        step="any"
                        {...register("amount", { required: true })}
                        className="form-control border-start-0 ps-0"
                      />
                    </div>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold text-dark fs-2 mb-1">Start Date</label>
                    <input type="date" {...register("start_date")} className="form-control bg-light border" />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold text-dark fs-2 mb-1">End Date</label>
                    <input type="date" {...register("end_date")} className="form-control bg-light border" />
                  </div>
                </div>

                <h6 className="fw-bold text-dark mb-3">Scope Points & Deliverables</h6>
                <JoditEditor
                  ref={editor}
                  value={content}
                  config={config}
                  tabIndex={1}
                  onBlur={(newContent) => setContent(newContent)}
                  onChange={(newContent) => setContent(newContent)}
                />
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white d-flex flex-row align-items-center justify-content-between">
              <Link to="/user/projects/addon-details" className="btn btn-outline-secondary px-4 rounded-pill">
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
                    Updating...
                  </>
                ) : (
                  <>
                    <FaSave /> Update Addon
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
};

export default EditAddon;
