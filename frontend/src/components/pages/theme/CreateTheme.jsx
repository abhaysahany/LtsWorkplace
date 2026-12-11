import React, { useEffect, useState, useMemo } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { createNewTheme, getAllThemes } from "../../../services/AuthServices";
import {
  FaLayerGroup,
  FaSearch,
  FaPlus,
  FaEdit,
  FaCheckCircle,
  FaPalette,
  FaArrowLeft,
  FaFolder,
} from "react-icons/fa";
import toast from "react-hot-toast";
import EditTheme from "./EditTheme";

const CreateTheme = () => {
  const [themes, setThemes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
  } = useForm({
    defaultValues: {
      name: "",
    },
  });

  const loadThemes = async () => {
    try {
      setLoading(true);
      const response = await getAllThemes();
      if (response.data && response.data.status === 200) {
        setThemes(response.data.themes || []);
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to load themes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadThemes();
  }, []);

  const onSubmit = async (data) => {
    try {
      const response = await createNewTheme(data);
      if (response.data && (response.data.status === 201 || response.data.status === 200)) {
        toast.success(response.data.message || "Theme registered successfully!");
        reset();
        loadThemes();
      } else {
        toast.error("Theme creation failed");
      }
    } catch (error) {
      if (error.response?.data?.errors) {
        const errs = error.response.data.errors;
        Object.keys(errs).forEach((field) => {
          setError(field, { message: errs[field][0] });
        });
      } else {
        toast.error(error.response?.data?.message || "Theme creation failed");
      }
    }
  };

  const handleEditClick = (theme) => {
    setSelectedTheme(theme);
    setShowEditModal(true);
  };

  const filteredThemes = useMemo(() => {
    return themes.filter((t) =>
      (t.name || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [themes, searchTerm]);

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
                    <FaLayerGroup className="text-primary fs-5" style={{ color: "#a5b4fc" }} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="mb-0 fw-bold text-white">Theme & Template Management Engine</h4>
                      <span className="badge bg-primary px-2 py-1 fs-1 rounded-pill">UI Architecture</span>
                    </div>
                    <p className="text-light opacity-75 fs-2 mb-0">
                      Standardize visual themes, frontend templates & UI system presets for projects
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4 text-md-end mt-3 mt-md-0">
                <div className="d-flex align-items-center justify-content-md-end gap-2">
                  <Link
                    to="/user/projects/project-details"
                    className="btn btn-sm btn-outline-light d-flex align-items-center gap-1 rounded-pill px-3"
                  >
                    <FaArrowLeft className="fs-1" /> Portfolio
                  </Link>
                  <Link
                    to="/user/projects/create-project"
                    className="btn btn-sm btn-light d-flex align-items-center gap-1 rounded-pill px-3 fw-semibold text-primary"
                  >
                    <FaFolder className="fs-1 text-primary" /> + New Project
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            {/* Left Column: Create Theme Card */}
            <div className="col-12 col-lg-5">
              <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                <div className="card-header bg-white py-3 px-4 border-bottom">
                  <h6 className="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
                    <FaPalette className="text-primary" /> Register New Theme
                  </h6>
                  <small className="text-muted">Create a reusable design preset for projects</small>
                </div>

                <div className="card-body p-4">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="mb-3">
                      <label className="form-label fw-semibold text-dark fs-2 mb-1">
                        Theme / Template Name <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0 text-muted">
                          <FaLayerGroup />
                        </span>
                        <input
                          type="text"
                          {...register("name", {
                            required: "Theme name is required",
                          })}
                          className={`form-control border-start-0 ps-0 ${errors.name ? "is-invalid" : ""}`}
                          placeholder="e.g. Modern Glass Dark, Corporate Blue, Minimalist SaaS"
                        />
                      </div>
                      {errors.name && (
                        <div className="text-danger fs-1 mt-1">{errors.name.message}</div>
                      )}
                      <small className="text-muted fs-1 d-block mt-1">
                        Themes appear in project dropdowns for quick UI assignments.
                      </small>
                    </div>

                    <div className="pt-3">
                      <button
                        type="submit"
                        className="btn btn-primary w-100 rounded-pill shadow-sm d-flex align-items-center justify-content-center gap-2"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm" role="status"></span>
                            Registering...
                          </>
                        ) : (
                          <>
                            <FaPlus /> Register Theme Template
                          </>
                        )}
                      </button>
                    </div>
                  </form>

                  {/* Theme Info Box */}
                  <div className="p-3 bg-light rounded-3 mt-4 border">
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="text-muted fs-2">Total Themes in Engine</span>
                      <span className="fw-bold text-dark fs-3 font-monospace">{themes.length}</span>
                    </div>
                    <span className="badge bg-success-subtle text-success fs-1">Active Architecture</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Theme Catalog Directory */}
            <div className="col-12 col-lg-7">
              <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
                <div className="card-header bg-white py-3 px-4 border-bottom d-flex align-items-center justify-content-between flex-wrap gap-2">
                  <div>
                    <h6 className="fw-bold mb-0 text-dark">Theme Presets Directory</h6>
                    <small className="text-muted">Available templates for project creation</small>
                  </div>

                  <div className="input-group" style={{ maxWidth: "220px" }}>
                    <span className="input-group-text bg-light border-end-0 text-muted">
                      <FaSearch />
                    </span>
                    <input
                      type="text"
                      className="form-control bg-light border-start-0 ps-0 form-control-sm"
                      placeholder="Search themes..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                <div className="card-body p-0">
                  {loading ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-primary" role="status"></div>
                    </div>
                  ) : filteredThemes.length === 0 ? (
                    <div className="text-center py-5 text-muted">
                      No theme templates matched your search.
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th className="ps-4 text-uppercase fs-1 fw-bold text-muted">#</th>
                            <th className="text-uppercase fs-1 fw-bold text-muted">Theme Template Name</th>
                            <th className="text-uppercase fs-1 fw-bold text-muted">Preset Badge</th>
                            <th className="pe-4 text-end text-uppercase fs-1 fw-bold text-muted">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredThemes.map((theme, index) => (
                            <tr key={theme.id || index}>
                              <td className="ps-4 font-monospace text-muted">{index + 1}</td>
                              <td>
                                <div className="d-flex align-items-center gap-2">
                                  <div
                                    className="rounded-circle d-flex align-items-center justify-content-center text-primary bg-primary-subtle"
                                    style={{ width: "32px", height: "32px", fontSize: "14px" }}
                                  >
                                    <FaPalette />
                                  </div>
                                  <span className="fw-semibold text-dark">{theme.name}</span>
                                </div>
                              </td>
                              <td>
                                <span className="badge bg-light text-primary border px-2 py-1">
                                  UI Preset #{theme.id || index + 1}
                                </span>
                              </td>
                              <td className="pe-4 text-end">
                                <button
                                  type="button"
                                  onClick={() => handleEditClick(theme)}
                                  className="btn btn-sm btn-outline-primary rounded-pill px-3 d-inline-flex align-items-center gap-1 shadow-sm"
                                >
                                  <FaEdit /> Edit
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <EditTheme
        show={showEditModal}
        themeData={selectedTheme}
        handleClose={() => setShowEditModal(false)}
        setThemes={setThemes}
        themes={themes}
      />
    </MainLayout>
  );
};

export default CreateTheme;
