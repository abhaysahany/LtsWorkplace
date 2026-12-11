import React, { useContext } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { AuthContext } from "../../../services/Auth";
import toast from "react-hot-toast";
import { updatePassword } from "../../../services/AuthServices";

const Security = () => {
  const { staff } = useContext(AuthContext);
  const [loading, setLoading] = React.useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    reset,
  } = useForm();

  const onSubmit = async (data) => {
    // Simulate password validation
    if (data.password !== data.confirmPassword) {
      setError("confirmPassword", {
        type: "manual",
        message: "Passwords do not match",
      });
    } else {
      // Handle successful password change logic here
      const response = await updatePassword(data, staff.data.id);
      if (response.data.status == 200) {
        reset();
        toast.success(response.data.message || "Password updated successfully");
      } else {
        toast.error(response.data.message || "Failed to update password");
      }
      console.log("Password updated successfully:", data.newPassword);
    }
  };
  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          <div className="card card-body py-3">
            <div className="row align-items-center">
              <div className="col-12">
                <div className="d-sm-flex align-items-center justify-space-between">
                  <h4 className="mb-4 mb-sm-0 card-title">Security</h4>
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

          <div className="card">
            <div className="d-flex bg-primary align-items-center gap-2 card-header">
              <i className="ti ti-user-circle me-2 fs-6"></i>
              <span className="card-title d-block">Security</span>
            </div>

            <div className="card-body">
              <div className="row">
                <div className="col-lg-12 d-flex align-items-stretch">
                  <div className="card w-100 border position-relative overflow-hidden">
                    <div className="card-body p-4">
                      <h4 className="card-title">Change Password</h4>
                      <p className="card-subtitle mb-4">
                        To change your password please confirm here
                      </p>
                      <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="mb-3">
                          <label
                            htmlFor="exampleInputPassword2"
                            className="form-label"
                          >
                            New Password
                          </label>
                          <input
                            type="password"
                            className={`form-control ${errors.password ? "is-invalid" : ""}`}
                            id="exampleInputPassword2"
                            {...register("password", {
                              required: "Password is required",
                            })}
                            placeholder="Enter Password"
                          />
                          {errors.password && (
                            <p className="text-danger mt-1 invalid-feedback">
                              {errors.password.message}
                            </p>
                          )}
                        </div>
                        <div>
                          <label
                            htmlFor="exampleInputPassword3"
                            className="form-label"
                          >
                            Confirm Password
                          </label>
                          <input
                            type="password"
                            className={`form-control ${errors.confirmPassword ? "is-invalid" : ""}`}
                            {...register("confirmPassword", {
                              required: "Confirm Password is required",
                            })}
                            placeholder="Retype Password"
                          />
                          {errors.confirmPassword && (
                            <p className="text-danger mt-1 invalid-feedback">
                              {errors.confirmPassword.message}
                            </p>
                          )}
                        </div>
                        <div className="d-flex align-items-center justify-content-end my-4 gap-6">
                          <button className="btn btn-primary">
                            Update Password
                          </button>
                          <button className="btn bg-danger-subtle text-danger">
                            Reset
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Security;
