import React, { useEffect } from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { useForm } from "react-hook-form";
import { updateStaffLeave } from "../../../../services/AuthServices";
import toast from "react-hot-toast";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaUserCheck,
  FaCalendarAlt,
  FaCommentDots,
  FaInfoCircle,
} from "react-icons/fa";

const EditLeave = ({
  show,
  setShow,
  handleClose,
  leaveData,
  leaves,
  setLeaves,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  useEffect(() => {
    if (leaveData) {
      reset({
        response: leaveData.status === "Pending" ? "" : leaveData.status,
        reason: leaveData.admin_remarks || leaveData.reason || "",
      });
    }
  }, [leaveData, reset]);

  const onSubmit = async (data) => {
    try {
      const response = await updateStaffLeave(data, leaveData.id);
      if (response?.data?.status === 200) {
        const updatedLeaves = leaves.map((leave) =>
          leave.id === leaveData.id
            ? { ...leave, ...response.data.data, status: data.response }
            : leave
        );
        setLeaves(updatedLeaves);
        toast.success(`Leave request ${data.response.toLowerCase()} successfully`);
        handleClose();
        reset();
      } else {
        toast.error("Failed to update leave request");
      }
    } catch (error) {
      console.error("Error updating leave:", error);
      toast.error("Failed to update leave request");
    }
  };

  const staffName = leaveData?.staff?.name || "Staff Member";

  return (
    <Modal show={show} onHide={handleClose} centered size="md">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Modal.Header closeButton className="border-0 pb-0 pt-4 px-4">
          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-3 p-2 d-flex align-items-center justify-content-center"
              style={{ background: "rgba(139, 92, 246, 0.1)", color: "#8b5cf6" }}
            >
              <FaUserCheck className="fs-5" />
            </div>
            <div>
              <Modal.Title className="fs-5 fw-bold text-dark mb-0">
                Leave Request Decision
              </Modal.Title>
              <p className="text-muted fs-2 mb-0">
                Application by <span className="fw-semibold text-primary">{staffName}</span>
              </p>
            </div>
          </div>
        </Modal.Header>

        <Modal.Body className="px-4 py-3">
          {/* Request Details Summary Card */}
          {leaveData && (
            <div
              className="p-3 rounded-3 mb-3"
              style={{ background: "#f8fafc", border: "1px solid #e2e8f0" }}
            >
              <div className="row g-2 fs-2">
                <div className="col-6">
                  <span className="text-muted d-block">Leave Type:</span>
                  <span className="fw-semibold text-dark">{leaveData.leave_type || "Personal"}</span>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block">Duration:</span>
                  <span className="fw-semibold text-dark">{leaveData.number_of_days || 1} Days</span>
                </div>
                <div className="col-12 mt-2">
                  <span className="text-muted d-block">Dates:</span>
                  <span className="fw-medium text-dark">
                    {leaveData.start_date} to {leaveData.end_date}
                  </span>
                </div>
                {leaveData.reason && (
                  <div className="col-12 mt-2">
                    <span className="text-muted d-block">Employee Reason:</span>
                    <span className="text-muted fst-italic">"{leaveData.reason}"</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mb-3">
            <label className="form-label fs-2 fw-semibold text-dark mb-1">
              Decision / Authorization Action <span className="text-danger">*</span>
            </label>
            <select
              className={`form-select ${errors.response ? "is-invalid" : ""}`}
              {...register("response", {
                required: "Please select an approval decision",
              })}
            >
              <option value="">-- Choose Decision --</option>
              <option value="Approved">✓ Approve Leave Application</option>
              <option value="Rejected">✕ Reject / Deny Application</option>
            </select>
            {errors.response && (
              <small className="text-danger fs-1 mt-1 d-block">
                {errors.response.message}
              </small>
            )}
          </div>

          <div className="mb-2">
            <label className="form-label fs-2 fw-semibold text-dark mb-1">
              Manager Remarks & Feedback <span className="text-danger">*</span>
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted align-items-start pt-2">
                <FaCommentDots />
              </span>
              <textarea
                rows="3"
                className={`form-control ${errors.reason ? "is-invalid" : ""}`}
                {...register("reason", {
                  required: "Remarks/reason are required for audit trail",
                })}
                placeholder="Enter approval note or rejection rationale for the staff member..."
              ></textarea>
            </div>
            {errors.reason && (
              <small className="text-danger fs-1 mt-1 d-block">
                {errors.reason.message}
              </small>
            )}
          </div>
        </Modal.Body>

        <Modal.Footer className="border-0 pt-0 px-4 pb-4">
          <Button variant="light" onClick={handleClose} className="px-3 rounded-2">
            Cancel
          </Button>
          <Button
            variant="primary"
            type="submit"
            disabled={isSubmitting}
            className="px-4 rounded-2 d-inline-flex align-items-center gap-1 shadow-sm"
          >
            {isSubmitting ? "Submitting..." : "Submit Authorization"}
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
};

export default EditLeave;
