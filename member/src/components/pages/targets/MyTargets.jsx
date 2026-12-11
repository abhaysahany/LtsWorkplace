import React, { useContext, useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { FaRegEdit } from "react-icons/fa";
import {
  deleteTarget,
  fetchTargets,
  saveMyTarget,
} from "../../../services/AuthServices";
import { AuthContext } from "../../../services/Auth";
import toast from "react-hot-toast";
import { dateTemplate } from "../../../config";
import { Button } from "primereact/button";
import { confirmDialog } from "primereact/confirmdialog";

const MyTargets = () => {
  const [loading, setLoading] = useState(false);
  const [targets, setTargets] = useState([]);
  const { staff } = useContext(AuthContext);
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    reset,
  } = useForm();

  const loadTargets = async () => {
    try {
      const response = await fetchTargets(staff.data.id);
      console.log(response);

      if (response.data.status == 200) {
        setTargets(response.data.targets);
      } else {
        toast.error("Failed to load targets");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    console.log(data);
    try {
      const response = await saveMyTarget(data, staff.data.id);
      console.log(response);
      if (response.data.status == 200) {
        toast.success(response.data.message);
        reset();
        loadTargets();
      }
      setLoading(false);
    } catch (error) {
      console.log(error);
      if (error.response.data.status == 400) {
        setLoading(false);
        const errors = error.response.data.errors;
        Object.keys(errors).forEach((field) => {
          setError(field, { message: errors[field][0] });
        });
      }
    }
  };

  const deleteRequest = (id) => {
    confirmDialog({
      message: "Are you sure you want to delete this target?",
      header: "Delete Confirmation",
      icon: "pi pi-exclamation-triangle",
      //defaultFocus: "accept",
      accept: async () => {
        try {
          const response = await deleteTarget(id);
          console.log(response);

          if (response.data.status == 200) {
            toast.success("Target deleted successfully");
            loadTargets();
          }
        } catch (error) {
          console.log(error);
        }
      },
    });
  };

  const actionTemplate = (rowData) => {
    return (
      <>
        <Button
          style={{ color: "dark", marginRight: "0.5rem" }}
          icon="pi pi-pencil"
          rounded
          outlined
          severity="warning"
          className="p-button-sm"
          title="Edit"
        />

        <Button
          style={{ color: "white" }}
          icon="pi pi-trash"
          rounded
          outlined
          severity="danger"
          className="p-button-sm"
          title="Reject"
          onClick={() => deleteRequest(rowData.id)}
        />
      </>
    );
  };

  const statusTemplate = (rowData) => {
    let badgeClass = "";
    const status = rowData.status?.toLowerCase();

    if (status === "active" || status === "completed") {
      badgeClass = "bg-success";
    } else if (status === "inactive" || status === "pending") {
      badgeClass = "bg-warning";
    } else if (status === "cancelled" || status === "rejected") {
      badgeClass = "bg-danger";
    } else {
      badgeClass = "bg-secondary";
    }

    return (
      <span className={`badge ${badgeClass} text-white`}>{rowData.status}</span>
    );
  };

  useEffect(() => {
    loadTargets();
  }, []);
  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          <div className="card card-body py-3">
            <div className="row align-items-center">
              <div className="col-12">
                <div className="d-sm-flex align-items-center justify-space-between">
                  <h4 className="mb-4 mb-sm-0 card-title">My Target</h4>
                  <nav aria-label="breadcrumb" className="ms-auto">
                    <ol className="breadcrumb">
                      <li className="breadcrumb-item d-flex align-items-center">
                        <span className="text-muted text-decoration-none d-flex">
                          <iconify-icon
                            icon="solar:home-2-line-duotone"
                            className="fs-6"
                          >
                            <template shadowrootmode="open">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="1em"
                                height="1em"
                                viewBox="0 0 24 24"
                              >
                                <g
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                >
                                  <path
                                    d="M2 12.204c0-2.289 0-3.433.52-4.381c.518-.949 1.467-1.537 3.364-2.715l2-1.241C9.889 2.622 10.892 2 12 2s2.11.622 4.116 1.867l2 1.241c1.897 1.178 2.846 1.766 3.365 2.715S22 9.915 22 12.203v1.522c0 3.9 0 5.851-1.172 7.063S17.771 22 14 22h-4c-3.771 0-5.657 0-6.828-1.212S2 17.626 2 13.725z"
                                    opacity=".5"
                                  ></path>
                                  <path
                                    strokeLinecap="round"
                                    d="M12 15v3"
                                  ></path>
                                </g>
                              </svg>
                            </template>
                          </iconify-icon>
                        </span>
                      </li>
                      <li className="breadcrumb-item">
                        <Link to="/staff/dashboard">
                          <span className="badge fw-medium fs-2 bg-primary-subtle text-primary">
                            Dashboard
                          </span>
                        </Link>
                      </li>
                    </ol>
                  </nav>
                </div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-lg-12 ">
              <div className="card">
                <div className="card-body p-4">
                  <h4 className="card-title mb-4">Create Target</h4>
                  <form onSubmit={handleSubmit(onSubmit)}>
                    {/* Leave Type */}
                    <div className="mb-3">
                      <label
                        htmlFor="leaveType"
                        className="form-label fw-semibold"
                      >
                        Target Type <span className="text-danger">*</span>
                      </label>
                      <select
                        className={`form-select ${errors.leaveType ? "is-invalid" : ""}`}
                        {...register("targetType", {
                          required: "Target Type is required",
                        })}
                      >
                        <option value="">-- Select Target Type --</option>
                        <option value="Work">Work</option>
                        <option value="Health">Health</option>
                        <option value="Home">Home</option>
                        <option value="Wealth">Wealth</option>
                        <option value="Other">Other</option>
                      </select>
                      {errors.targetType && (
                        <div className="invalid-feedback d-block">
                          {errors.targetType.message}
                        </div>
                      )}
                    </div>

                    {/* Date Range */}
                    <div className="row">
                      <div className="col-md-12">
                        <div className="mb-3">
                          <label
                            htmlFor="finishingDate"
                            className="form-label fw-semibold"
                          >
                            Finishing Date{" "}
                            <span className="text-danger">*</span>
                          </label>
                          <input
                            type="date"
                            className={`form-control ${errors.finishingDate ? "is-invalid" : ""}`}
                            {...register("finishingDate", {
                              required: "Finishing date is required",
                            })}
                            min={new Date().toISOString().split("T")[0]}
                          />
                          {errors.finishingDate && (
                            <div className="invalid-feedback d-block">
                              {errors.finishingDate.message}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Reason */}
                    <div className="mb-3">
                      <label
                        htmlFor="target"
                        className="form-label fw-semibold"
                      >
                        My Target <span className="text-danger">*</span>
                      </label>
                      <textarea
                        className={`form-control ${errors.target ? "is-invalid" : ""}`}
                        rows="4"
                        placeholder="Please provide details about your target..."
                        {...register("target", {
                          required: "Target data is required",
                        })}
                        style={{ resize: "none" }}
                      ></textarea>
                      <small className="text-warning d-block mt-1">
                        All the created taget will be personal and visible to
                        yourself only
                      </small>
                      {errors.target && (
                        <div className="invalid-feedback d-block">
                          {errors.target.message}
                        </div>
                      )}
                    </div>

                    {/* Buttons */}
                    <div className="d-flex gap-2 justify-content-end">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span
                              className="spinner-border spinner-border-sm me-2"
                              aria-hidden="true"
                            ></span>
                            Submitting...
                          </>
                        ) : (
                          "Create Target"
                        )}
                      </button>
                      <button
                        type="reset"
                        className="btn btn-outline-secondary"
                      >
                        Clear Form
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
            <div className="col-lg-12 ">
              <div className="card">
                <div className="card-body" style={{ overflow: "auto" }}>
                  <div className="mb-2"></div>

                  <DataTable
                    value={targets}
                    showGridlines
                    loading={loading}
                    paginator
                    rows={10}
                    dataKey="id"
                    filterDisplay="row"
                    stripedRows
                    tableStyle={{
                      minWidth: "50rem",
                    }}
                  >
                    <Column
                      header="S.No"
                      body={(rowData, { rowIndex }) => rowIndex + 1}
                    ></Column>
                    <Column
                      field="target"
                      header="Target"
                      filter
                      filterPlaceholder="Search by target"
                    ></Column>
                    <Column field="type" header="Type"></Column>
                    <Column
                      field="create_date"
                      header="CreateDate"
                      body={(rowData) => dateTemplate(rowData, "create_date")}
                    ></Column>
                    <Column
                      field="finish_date"
                      header="FinishDate"
                      body={(rowData) => dateTemplate(rowData, "finish_date")}
                    ></Column>
                    <Column
                      field="status"
                      header="Status"
                      body={statusTemplate}
                    ></Column>
                    <Column header="Action" body={actionTemplate}></Column>
                  </DataTable>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default MyTargets;
