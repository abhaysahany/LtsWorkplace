import React, { useEffect } from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { updateLoginDetails } from "../../../../services/AuthServices";
import { formatToIST } from "../../../../config";
import { FaUserClock, FaSignInAlt, FaSignOutAlt, FaToggleOn, FaCheck } from "react-icons/fa";

// Helper function to calculate capped logout time (max 8 hours or remaining time in the day)
export const calculateCappedLogoutTime = (loginTimeStr, logoutTimeStr) => {
  if (!loginTimeStr || !logoutTimeStr) return logoutTimeStr;

  const loginDate = new Date(loginTimeStr);
  const logoutDate = new Date(logoutTimeStr);

  if (isNaN(loginDate.getTime()) || isNaN(logoutDate.getTime())) {
    return logoutTimeStr;
  }

  const diffMs = logoutDate.getTime() - loginDate.getTime();
  const maxMs = 8 * 60 * 60 * 1000; // 8 hours in ms

  // Check if logout date is different from login date, or duration > 8 hours
  const isDifferentDay =
    loginDate.getFullYear() !== logoutDate.getFullYear() ||
    loginDate.getMonth() !== logoutDate.getMonth() ||
    loginDate.getDate() !== logoutDate.getDate();

  if (diffMs > maxMs || isDifferentDay) {
    const eightHoursLater = new Date(loginDate.getTime() + maxMs);
    const dayChangedWith8Hours =
      loginDate.getFullYear() !== eightHoursLater.getFullYear() ||
      loginDate.getMonth() !== eightHoursLater.getMonth() ||
      loginDate.getDate() !== eightHoursLater.getDate();

    let adjustedLogoutDate;
    if (dayChangedWith8Hours) {
      // If adding 8 hours crosses into the next day, cap to the end of the same day (23:59)
      adjustedLogoutDate = new Date(
        loginDate.getFullYear(),
        loginDate.getMonth(),
        loginDate.getDate(),
        23,
        59,
        0,
        0
      );
    } else {
      // Otherwise, cap to exactly 8 hours from login time
      adjustedLogoutDate = eightHoursLater;
    }

    const year = adjustedLogoutDate.getFullYear();
    const month = String(adjustedLogoutDate.getMonth() + 1).padStart(2, "0");
    const day = String(adjustedLogoutDate.getDate()).padStart(2, "0");
    const hours = String(adjustedLogoutDate.getHours()).padStart(2, "0");
    const minutes = String(adjustedLogoutDate.getMinutes()).padStart(2, "0");

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  return logoutTimeStr;
};

const EditLogin = ({ show, handleClose, logins, setLogins, logData }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    getValues,
    reset,
  } = useForm({
    defaultValues: {
      login_time: "",
      logout_time: "",
      status: "",
    },
  });

  useEffect(() => {
    if (logData) {
      const formattedLoginTime = formatToIST(logData.login_time);
      const formattedLogoutTime = formatToIST(logData.logout_time);
      reset({
        login_time: formattedLoginTime,
        logout_time: formattedLogoutTime,
        status: logData.status || "",
      });
    }
  }, [logData, reset]);

  const handleTimeBlur = () => {
    const { login_time, logout_time } = getValues();
    if (login_time && logout_time) {
      const adjusted = calculateCappedLogoutTime(login_time, logout_time);
      if (adjusted !== logout_time) {
        setValue("logout_time", adjusted, { shouldValidate: true });
        toast.dismiss();
        toast("Logout time adjusted to max 8 hours / end of day", {
          icon: "ℹ️",
        });
      }
    }
  };

  const onSubmit = async (data) => {
    try {
      const adjustedLogout = calculateCappedLogoutTime(data.login_time, data.logout_time);
      const payload = {
        ...data,
        logout_time: adjustedLogout,
      };

      const response = await updateLoginDetails(logData.id, payload);
      if (response?.data?.status === 200) {
        toast.success("Login session updated successfully");
        const updatedLogins = logins.map((login) =>
          login.id === logData.id ? (response.data.login || { ...login, ...payload }) : login
        );
        setLogins(updatedLogins);
        handleClose();
      } else if (response?.data?.status === 400) {
        toast.error(response.data.message || "Validation error");
      }
    } catch (error) {
      console.error("Error updating login:", error);
      toast.error("Failed to update login details");
    }
  };

  const staffName = logData?.staff?.name || "Staff Member";

  return (
    <Modal show={show} onHide={handleClose} centered size="md">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Modal.Header closeButton className="border-0 pb-0 pt-4 px-4">
          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-3 p-2 d-flex align-items-center justify-content-center"
              style={{ background: "rgba(14, 165, 233, 0.1)", color: "#0ea5e9" }}
            >
              <FaUserClock className="fs-5" />
            </div>
            <div>
              <Modal.Title className="fs-5 fw-bold text-dark mb-0">
                Adjust Session Timecard
              </Modal.Title>
              <p className="text-muted fs-2 mb-0">
                Session adjustment for <span className="fw-semibold text-primary">{staffName}</span>
              </p>
            </div>
          </div>
        </Modal.Header>

        <Modal.Body className="px-4 py-3">
          <div className="mb-3">
            <label className="form-label fs-2 fw-semibold text-dark mb-1">
              Clock In Timestamp
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted">
                <FaSignInAlt className="text-success" />
              </span>
              <input
                type="datetime-local"
                className={`form-control ${errors.login_time ? "is-invalid" : ""}`}
                {...register("login_time", {
                  required: "Clock in timestamp is required",
                  onBlur: handleTimeBlur,
                })}
              />
            </div>
            {errors.login_time && (
              <small className="text-danger fs-1 mt-1 d-block">
                {errors.login_time.message}
              </small>
            )}
          </div>

          <div className="mb-3">
            <label className="form-label fs-2 fw-semibold text-dark mb-1">
              Clock Out Timestamp
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted">
                <FaSignOutAlt className="text-danger" />
              </span>
              <input
                type="datetime-local"
                className={`form-control ${errors.logout_time ? "is-invalid" : ""}`}
                {...register("logout_time", {
                  onBlur: handleTimeBlur,
                })}
              />
            </div>
          </div>

          <div className="mb-2">
            <label className="form-label fs-2 fw-semibold text-dark mb-1">
              Session Status
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light text-muted">
                <FaToggleOn />
              </span>
              <select
                className={`form-select ${errors.status ? "is-invalid" : ""}`}
                {...register("status", {
                  required: "Status is required",
                })}
              >
                <option value="">-- Choose Status --</option>
                <option value="Open">Open (Active / In-Progress)</option>
                <option value="Closed">Closed (Completed Shift)</option>
              </select>
            </div>
            {errors.status && (
              <small className="text-danger fs-1 mt-1 d-block">
                {errors.status.message}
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
            <FaCheck /> {isSubmitting ? "Saving..." : "Save Timecard"}
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
};

export default EditLogin;
