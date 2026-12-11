import React, { useEffect } from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { updateLoginDetails } from "../../../services/AuthServices";
import { formatToIST } from "../../../config";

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

const EditLogin = ({ show, handleClose, loginData, setLoginData, logData }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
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
      if (response.data.status == 200) {
        toast.success("Login details updated successfully");
        const updatedLogins = loginData.map((login) =>
          login.id === logData.id ? response.data.login : login,
        );
        setLoginData(updatedLogins);
        handleClose();
      } else if (response.data.status == 400) {
        toast.error(response.data.message);
      }
    } catch (error) {
      if (error.response?.data?.status == 400) {
        toast.error(error.response?.data?.message || "Validation error");
      } else {
        console.error(error);
        toast.error("Failed to update login details. Error: " + (error.message || "Unknown error"));
      }
    }
  };
  console.log(logData);

  return (
    <Modal show={show} onHide={handleClose}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Modal.Header closeButton>
          <Modal.Title>Login Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <label htmlFor="leaveType" className="form-label fw-semibold">
              Login Time
            </label>
            <input
              type="datetime-local"
              className={`form-select ${errors.login_time ? "is-invalid" : ""}`}
              {...register("login_time", {
                required: "Login Time is required",
                onBlur: handleTimeBlur,
              })}
            />
            {errors.login_time && (
              <div className="invalid-feedback d-block">
                {errors.login_time.message}
              </div>
            )}
          </div>
          <div className="mb-3">
            <label htmlFor="leaveType" className="form-label fw-semibold">
              Logout Time
            </label>
            <input
              type="datetime-local"
              className={`form-select ${errors.logout_time ? "is-invalid" : ""}`}
              {...register("logout_time", {
                required: "Logout Time is required",
                onBlur: handleTimeBlur,
              })}
            />
            {errors.logout_time && (
              <div className="invalid-feedback d-block">
                {errors.logout_time.message}
              </div>
            )}
          </div>
          <div className="mb-3">
            <label htmlFor="leaveType" className="form-label fw-semibold">
              Log Status
            </label>
            <select
              className={`form-select ${errors.status ? "is-invalid" : ""}`}
              {...register("status", {
                required: "Status is required",
              })}
            >
              <option value="">Select Option</option>
              <option value="Open">Open</option>
              <option value="Closed">Closed</option>
            </select>
            {errors.status && (
              <div className="invalid-feedback d-block">
                {errors.status.message}
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" type="submit">
            Update Log Details
          </Button>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
};

export default EditLogin;
