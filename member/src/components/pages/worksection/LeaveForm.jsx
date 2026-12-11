import React, { useContext, useEffect, useState } from "react";
import { FiUpload, FiX } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { AuthContext } from "../../../services/Auth";
import toast from "react-hot-toast";
import {
  loadLeaveData,
  saveLeaveRequest,
} from "../../../services/AuthServices";

const LeaveForm = () => {
  const { staff } = useContext(AuthContext);
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    reset,
    watch,
  } = useForm();
  const { endDate, startDate } = watch();
  const [loading, setLoading] = useState(false);
  const [leaves, setLeaves] = useState({
    sick: 0,
    personal: 0,
    vacation: 0,
    casual: 0,
  });
  const leaveTypes = [
    { value: "Sick Leave", label: "Sick Leave" },
    { value: "Personal Leave", label: "Personal Leave" },
    { value: "Vacation", label: "Vacation" },
    { value: "Maternity Leave", label: "Maternity Leave" },
    { value: "Paternity Leave", label: "Paternity Leave" },
    { value: "Casual Leave", label: "Casual Leave" },
    { value: "Unpaid Leave", label: "Unpaid Leave" },
  ];

  const loadLeaves = async () => {
    try {
      const response = await loadLeaveData(staff.data.id);
      if (response.data.status == 200) {
        setLeaves({
          sick: response.data.data.sick,
          personal: response.data.data.personal,
          vacation: response.data.data.vacation,
          casual: response.data.data.casual,
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  // const handleFileChange = (e) => {
  //   const files = Array.from(e.target.files);
  //   if (files.length > 3) {
  //     setErrors((prev) => ({
  //       ...prev,
  //       attachments: "Maximum 3 files allowed",
  //     }));
  //     return;
  //   }

  //   setFormData((prev) => ({
  //     ...prev,
  //     attachments: (prev.attachments || []).concat(files),
  //   }));
  //   setErrors((prev) => ({
  //     ...prev,
  //     attachments: "",
  //   }));
  // };

  // const removeAttachment = (index) => {
  //   setFormData((prev) => ({
  //     ...prev,
  //     attachments: prev.attachments.filter((_, i) => i !== index),
  //   }));
  // };

  const calculateDays = () => {
    if (startDate && endDate) {
      if (startDate == endDate) {
        return 1;
      }
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
      return diff > 0 ? diff : 0;
    }
    return 0;
  };

  const onSubmit = async (data) => {
    setLoading(true);
    console.log(data);
    try {
      setLoading(false);
      const response = await saveLeaveRequest(data, staff.data.id);
      console.log(response);
      if (response.data.status == 200) {
        toast.success(response.data.message);
        reset();
      }
    } catch (error) {
      console.log(error.response);
      if (error.response.data.status == 400) {
        setLoading(false);
        const errors = error.response.data.errors;
        Object.keys(errors).forEach((field) => {
          setError(field, { message: errors[field][0] });
        });
      }
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  return (
    <div className="row">
      <div className="col-lg-8">
        <div className="card">
          <div className="card-body">
            <h4 className="card-title mb-4">Apply for Leave</h4>

            <form onSubmit={handleSubmit(onSubmit)}>
              {/* Leave Type */}
              <div className="mb-3">
                <label htmlFor="leaveType" className="form-label fw-semibold">
                  Leave Type <span className="text-danger">*</span>
                </label>
                <select
                  className={`form-select ${errors.leaveType ? "is-invalid" : ""}`}
                  {...register("leaveType", {
                    required: "Leave Type is required",
                  })}
                >
                  <option value="">-- Select Leave Type --</option>
                  {leaveTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                {errors.leaveType && (
                  <div className="invalid-feedback d-block">
                    {errors.leaveType.message}
                  </div>
                )}
              </div>

              {/* Date Range */}
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label
                      htmlFor="startDate"
                      className="form-label fw-semibold"
                    >
                      Start Date <span className="text-danger">*</span>
                    </label>
                    <input
                      type="date"
                      className={`form-control ${errors.startDate ? "is-invalid" : ""}`}
                      {...register("startDate", {
                        required: "Start date is required",
                      })}
                      min={new Date().toISOString().split("T")[0]}
                    />
                    {errors.startDate && (
                      <div className="invalid-feedback d-block">
                        {errors.startDate.message}
                      </div>
                    )}
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-3">
                    <label htmlFor="endDate" className="form-label fw-semibold">
                      End Date <span className="text-danger">*</span>
                    </label>
                    <input
                      type="date"
                      className={`form-control ${errors.endDate ? "is-invalid" : ""}`}
                      {...register("endDate", {
                        required: "End date is required",
                      })}
                      min={startDate || new Date().toISOString().split("T")[0]}
                    />
                    {errors.endDate && (
                      <div className="invalid-feedback d-block">
                        {errors.endDate.message}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Days Display */}
              {calculateDays() > 0 && (
                <div
                  className="alert alert-info d-flex align-items-center"
                  role="alert"
                >
                  <span className="fw-semibold me-2">Total Days:</span>
                  <span className="badge bg-info fs-6">
                    <input
                      type="hidden"
                      {...register("calculateDays")}
                      value={calculateDays()}
                    />
                    {calculateDays()} days
                  </span>
                </div>
              )}

              {/* Reason */}
              <div className="mb-3">
                <label htmlFor="reason" className="form-label fw-semibold">
                  Reason for Leave <span className="text-danger">*</span>
                </label>
                <textarea
                  className={`form-control ${errors.reason ? "is-invalid" : ""}`}
                  rows="4"
                  placeholder="Please provide details about your leave request..."
                  {...register("reason", {
                    required: "Leave Reason is required",
                  })}
                  style={{ resize: "none" }}
                ></textarea>
                <small className="text-muted d-block mt-1">
                  Minimum 10 characters required
                </small>
                {errors.reason && (
                  <div className="invalid-feedback d-block">
                    {errors.reason.message}
                  </div>
                )}
              </div>

              {/* File Upload */}
              {/* <div className="mb-4">
                <label htmlFor="attachments" className="form-label fw-semibold">
                  Attachments <span className="text-muted">(Optional)</span>
                </label>
                <div className="upload-area border-2 border-dashed rounded p-4 text-center bg-light">
                  <input
                    type="file"
                    id="attachments"
                    multiple
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="d-none"
                  />
                  <label htmlFor="attachments" className="mb-0 cursor-pointer">
                    <div className="mb-2 text-primary">
                      <FiUpload size={32} className="mx-auto d-block" />
                    </div>
                    <p className="mb-1 fw-semibold">
                      Click to upload or drag and drop
                    </p>
                    <small className="text-muted">
                      PDF, DOC, DOCX, JPG, PNG (Max 3 files)
                    </small>
                  </label>
                </div>
                {errors.attachments && (
                  <div className="text-danger small mt-2">
                    {errors.attachments}
                  </div>
                )}

                {formData.attachments.length > 0 && (
                  <div className="mt-3">
                    <p className="fw-semibold mb-2">Attached Files:</p>
                    <div className="d-flex flex-column gap-2">
                      {formData.attachments.map((file, index) => (
                        <div
                          key={index}
                          className="d-flex justify-content-between align-items-center bg-light p-2 rounded"
                        >
                          <div className="d-flex align-items-center gap-2">
                            <span className="badge bg-primary">
                              {index + 1}
                            </span>
                            <span className="text-truncate">{file.name}</span>
                            <small className="text-muted">
                              ({(file.size / 1024).toFixed(2)} KB)
                            </small>
                          </div>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => removeAttachment(index)}
                          >
                            <FiX size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div> */}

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
                    "Submit Leave Request"
                  )}
                </button>
                <button type="reset" className="btn btn-outline-secondary">
                  Clear Form
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Info Sidebar */}
      <div className="col-lg-4">
        <div className="card mb-3">
          <div className="card-body">
            <h5 className="card-title">Leave Statics</h5>
            <div className="leave-balance">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span>Sick Leave</span>
                <span className="badge bg-success">{leaves.sick} days</span>
              </div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span>Personal Leave</span>
                <span className="badge bg-warning">{leaves.personal} days</span>
              </div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span>Vacation</span>
                <span className="badge bg-info">{leaves.vacation} days</span>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                <span>Casual Leave</span>
                <span className="badge bg-primary">{leaves.casual} days</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <h5 className="card-title">Important Notes</h5>
            <ul className="list-unstyled small">
              <li className="mb-2">
                ✓ Give at least 3 days advance notice for regular leaves
              </li>
              <li className="mb-2">
                ✓ Emergency leaves require immediate notification to your
                manager
              </li>
              <li className="mb-2">
                ✓ Attachments are optional but recommended for medical or
                special reasons
              </li>
              <li className="mb-2">
                ✓ Your manager will review and approve/reject your request
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveForm;
