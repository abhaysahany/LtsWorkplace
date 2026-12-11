import React, { useEffect } from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { useForm } from "react-hook-form";
import { updateSalaryRate } from "../../../services/AuthServices";
import toast from "react-hot-toast";
import { FaUserTie, FaMoneyBillWave, FaClock, FaCalendarAlt, FaStickyNote, FaCheck } from "react-icons/fa";

const UpdateSalary = ({ rates, show, handleClose, rateData, setRates }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const response = await updateSalaryRate(rateData.id, data);
      const updatedRates = rates.map((rate) =>
        rate.id === rateData.id ? { ...rate, ...data } : rate
      );
      setRates(updatedRates);
      toast.success("Salary rate updated successfully");
      handleClose();
    } catch (error) {
      console.error("Error updating salary rate:", error);
      toast.error("Failed to update salary rate");
    }
  };

  useEffect(() => {
    if (rateData) {
      reset({
        name: rateData.staff?.name || "",
        hourly_rate_base: rateData.hourly_rate_base || "",
        overtime_hourly_rate: rateData.overtime_hourly_rate || "",
        effective_from: rateData.effective_from || "",
        notes: rateData.notes || "",
      });
    }
  }, [rateData, reset]);

  const staffName = rateData?.staff?.name || "Staff Member";

  return (
    <Modal show={show} onHide={handleClose} centered size="md">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Modal.Header closeButton className="border-0 pb-0 pt-4 px-4">
          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-3 p-2 d-flex align-items-center justify-content-center"
              style={{ background: "rgba(79, 70, 229, 0.1)", color: "#4f46e5" }}
            >
              <FaMoneyBillWave className="fs-5" />
            </div>
            <div>
              <Modal.Title className="fs-5 fw-bold text-dark mb-0">
                Update Salary Rate
              </Modal.Title>
              <p className="text-muted fs-2 mb-0">
                Adjust compensation for <span className="fw-semibold text-primary">{staffName}</span>
              </p>
            </div>
          </div>
        </Modal.Header>

        <Modal.Body className="px-4 py-3">
          <div className="mb-3">
            <label className="form-label fs-2 fw-semibold text-dark mb-1">
              Base Hourly Rate (₹ / hr)
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted fw-bold">₹</span>
              <input
                type="number"
                step="0.01"
                {...register("hourly_rate_base", {
                  required: "Base Hourly Rate is required",
                  min: { value: 0, message: "Rate cannot be negative" },
                })}
                className={`form-control ${errors.hourly_rate_base ? "is-invalid" : ""}`}
                placeholder="e.g. 250"
              />
            </div>
            {errors.hourly_rate_base && (
              <small className="text-danger fs-1 mt-1 d-block">
                {errors.hourly_rate_base.message}
              </small>
            )}
          </div>

          <div className="mb-3">
            <label className="form-label fs-2 fw-semibold text-dark mb-1">
              Overtime Hourly Rate (₹ / hr)
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted fw-bold">₹</span>
              <input
                type="number"
                step="0.01"
                {...register("overtime_hourly_rate", {
                  required: "Overtime Hourly Rate is required",
                  min: { value: 0, message: "Rate cannot be negative" },
                })}
                className={`form-control ${errors.overtime_hourly_rate ? "is-invalid" : ""}`}
                placeholder="e.g. 350"
              />
            </div>
            {errors.overtime_hourly_rate && (
              <small className="text-danger fs-1 mt-1 d-block">
                {errors.overtime_hourly_rate.message}
              </small>
            )}
          </div>

          <div className="mb-3">
            <label className="form-label fs-2 fw-semibold text-dark mb-1">
              Effective From Date
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted">
                <FaCalendarAlt />
              </span>
              <input
                type="date"
                {...register("effective_from", {
                  required: "Effective From date is required",
                })}
                className={`form-control ${errors.effective_from ? "is-invalid" : ""}`}
              />
            </div>
            {errors.effective_from && (
              <small className="text-danger fs-1 mt-1 d-block">
                {errors.effective_from.message}
              </small>
            )}
          </div>

          <div className="mb-2">
            <label className="form-label fs-2 fw-semibold text-dark mb-1">
              Notes & Revision Remarks
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted">
                <FaStickyNote />
              </span>
              <input
                type="text"
                {...register("notes")}
                className="form-control"
                placeholder="e.g. Annual revision, probation confirmed"
              />
            </div>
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
            <FaCheck /> {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
};

export default UpdateSalary;
