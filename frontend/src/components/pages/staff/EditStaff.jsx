import React, { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link, useParams } from "react-router-dom";

import { useForm } from "react-hook-form";
import { loadStaff, updateStaffData } from "../../../services/AuthServices";
import toast from "react-hot-toast";

const EditStaff = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    reset,
  } = useForm({
    defaultValues: {
      name: "",
      mobile: "",
      email: "",
      password: "",
      hire_date: "",
      type: "",
      place: "",
      status: "",
      department: "",
      can_manage_projects: false,
    },
  });
  const statusColor = {
    Open: "bg-warning",
    Tested: "bg-info",
    Given: "bg-primary",
    Completed: "bg-success",
  };
  const params = useParams();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadStaffData = async (id) => {
    setLoading(true);
    try {
      const response = await loadStaff(id);
      //console.log(response.data);
      if (response.data.status == 200) {
        setLoading(false);
        reset({
          name: response.data.staff.name,
          mobile: response.data.staff.mobile,
          email: response.data.staff.email,
          password: "",
          hire_date: response.data.staff.hire_date,
          type: response.data.staff.employment_type,
          place: response.data.staff.place,
          status: response.data.staff.status,
          department: response.data.staff.department,
          can_manage_projects: Boolean(response.data.staff.can_manage_projects),
          can_manage_hostings: Boolean(response.data.staff.can_manage_hostings),
        });
        setStaff(response.data.staff);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      setLoading(false);
      toast.error(error.response.message);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Add your API call here to update the project
      const response = await updateStaffData(data, params.id);
      console.log(response);

      if (response.data.status == 200) {
        setLoading(false);
        toast.success(response.data.message);
      }
    } catch (error) {
      console.log(error);
      setLoading(false);
      toast.error(error.response?.data?.message || "Failed to update staff");
    }
  };

  useEffect(() => {
    loadStaffData(params.id);
  }, [params.id, reset]);
  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          <div className="card card-body py-3">
            <div className="row align-items-center">
              <div className="col-12">
                <div className="d-sm-flex align-items-center justify-space-between">
                  <h4 className="mb-4 mb-sm-0 card-title">Edit Staff</h4>
                  <nav aria-label="breadcrumb" className="ms-auto">
                    <ol className="breadcrumb">
                      <li className="breadcrumb-item d-flex align-items-center">
                        <a
                          className="text-muted text-decoration-none d-flex"
                          href="../main/index.html"
                        >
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
                        </a>
                      </li>
                      <li className="breadcrumb-item">
                        <Link to="/staff/staff-details">
                          <span className="badge fw-medium fs-2 bg-primary-subtle text-primary">
                            Staff Details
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
            <div className="col-lg-12">
              <div className="card">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-7">
                    <h4 className="card-title">Staff Details</h4>
                  </div>
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="row">
                      <div className="col-md-6 mb-4">
                        <label className="form-label">
                          Staff Name <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          {...register("name", {
                            required: "Staff name field is required",
                          })}
                          className={`form-control ${errors.name && "is-invalid"}`}
                          placeholder="Staff Name"
                        />
                        {errors.name && (
                          <p className="invalid-feedback">
                            {errors.name.message}
                          </p>
                        )}
                      </div>
                      <div className="col-md-6 mb-4">
                        <label className="form-label">Mobile</label>
                        <input
                          type="text"
                          {...register("mobile", {
                            required: "Account Mobile field is required",
                            minLength: {
                              value: 10,
                              message:
                                "Mobile number must be at least 10 digits",
                            },
                          })}
                          className={`form-control ${errors.mobile && "is-invalid"}`}
                          placeholder="Enter Mobile"
                        />
                        {errors.mobile && (
                          <p className="invalid-feedback">
                            {errors.mobile.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-md-6 mb-4">
                        <label className="form-label">Account Email</label>
                        <input
                          type="text"
                          {...register("email", {
                            required: "Account Email field is required",
                            pattern: {
                              value: /^\S+@\S+$/i,
                              message: "Invalid email address",
                            },
                          })}
                          className={`form-control ${errors.email && "is-invalid"}`}
                          placeholder="Enter Account Email"
                        />
                        {errors.email && (
                          <p className="invalid-feedback">
                            {errors.email.message}
                          </p>
                        )}
                      </div>
                      <div className="col-md-6 mb-4">
                        <label className="form-label">Password</label>
                        <input
                          type="text"
                          {...register("password", {
                            minLength: {
                              value: 6,
                              message: "Password must be at least 6 characters",
                            },
                          })}
                          className={`form-control ${errors.password && "is-invalid"}`}
                          placeholder="Enter New Password"
                        />
                        {errors.password && (
                          <p className="invalid-feedback">
                            {errors.password.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-md-6 mb-4">
                        <label className="form-label">Hire Date</label>
                        <input
                          type="date"
                          {...register("hire_date", {
                            required: "Hire Date field is required",
                          })}
                          className={`form-control ${errors.hire_date && "is-invalid"}`}
                          placeholder="Enter Hire Date"
                        />
                        {errors.hire_date && (
                          <p className="invalid-feedback">
                            {errors.hire_date.message}
                          </p>
                        )}
                      </div>
                      <div className="col-md-6 mb-4">
                        <label className="form-label">Type</label>
                        <select
                          {...register("type", {
                            required: "Staff Type field is required",
                          })}
                          className={`form-select ${errors.hire_date && "is-invalid"}`}
                        >
                          <option value="">Select an option</option>
                          <option value="Full Time">Full Time</option>
                          <option value="Part Time">Part Time</option>
                          <option value="'Intern">'Intern</option>
                        </select>
                        {errors.type && (
                          <p className="invalid-feedback">
                            {errors.type.message}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="row">
                      <div className="col-md-6 mb-4">
                        <label className="form-label">Department</label>
                        <select
                          {...register("department", {
                            required: "Department field is required",
                          })}
                          className={`form-select ${errors.department && "is-invalid"}`}
                        >
                          <option value="">Select an option</option>
                          <option value="Website Development">
                            Website Development
                          </option>
                          <option value="App Development">
                            App Development
                          </option>
                          <option value="API Development">
                            API Development
                          </option>
                          <option value="Marketing">Marketing</option>
                        </select>
                        {errors.department && (
                          <p className="invalid-feedback">
                            {errors.department.message}
                          </p>
                        )}
                      </div>
                      <div className="col-md-6 mb-4">
                        <label className="form-label">Office Place</label>
                        <select
                          {...register("place", {
                            required: "Office Place field is required",
                          })}
                          className={`form-select ${errors.place && "is-invalid"}`}
                        >
                          <option value="">Select an option</option>
                          <option value="Meerut">Meerut</option>
                          <option value="Khurja">Khurja</option>
                        </select>
                        {errors.place && (
                          <p className="invalid-feedback">
                            {errors.place.message}
                          </p>
                        )}
                      </div>
                      <div className="col-12 mb-4">
                        <div className="p-3 bg-light rounded-3 border mb-3">
                          <div className="form-check form-switch d-flex align-items-center gap-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="projectPermissionSwitch"
                              {...register("can_manage_projects")}
                              style={{ cursor: "pointer", width: "2.5rem", height: "1.25rem" }}
                            />
                            <label
                              className="form-check-label fw-bold text-dark mb-0 ms-2"
                              htmlFor="projectPermissionSwitch"
                              style={{ cursor: "pointer" }}
                            >
                              Grant Project Create & Edit Power (Member Panel)
                            </label>
                          </div>
                          <p className="fs-2 text-muted mb-0 mt-1 ms-5">
                            When enabled, this member can create, edit, and update project details in their member workspace. Otherwise, they will only have View-Only access.
                          </p>
                        </div>

                        <div className="p-3 bg-light rounded-3 border">
                          <div className="form-check form-switch d-flex align-items-center gap-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="hostingPermissionSwitch"
                              {...register("can_manage_hostings")}
                              style={{ cursor: "pointer", width: "2.5rem", height: "1.25rem" }}
                            />
                            <label
                              className="form-check-label fw-bold text-dark mb-0 ms-2"
                              htmlFor="hostingPermissionSwitch"
                              style={{ cursor: "pointer" }}
                            >
                              Grant Hosting & Domain Management Power (Member Panel)
                            </label>
                          </div>
                          <p className="fs-2 text-muted mb-0 mt-1 ms-5">
                            When enabled, this member can create, edit, and manage hosting servers and domain records in the Member Panel.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="d-flex w-100 justify-content-end">
                      <button
                        type="submit"
                        className="btn bg-primary-subtle text-primary "
                      >
                        <span className="fs-4 me-1">+</span>
                        Update Staff
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* <div className="card">
                <div className="card-body">
                  <h4 className="card-title mb-7">
                    Project Other Informations
                  </h4>
                  <div className="row">
                    <div className="col-md-6 mb-7">
                      <label className="form-label">Project Domain</label>
                      <input
                        type="text"
                        className={`form-control ${errors.domain && "is-invalid"}`}
                        {...register("domain")}
                        placeholder="Enter Domain"
                      />
                    </div>
                    <div className="col-md-6">
                      <div className="col-md-6 mb-4">
                        <label className="form-label">
                          Project Sponsored By
                        </label>
                        <select
                          className={`form-select mr-sm-2 ${errors.sponsored && "is-invalid"}`}
                          {...register("sponsored", {
                            required: "Project sponsored field is required",
                          })}
                        >
                          <option value="">Select an option</option>
                          <option value="N2N Solutions">N2N Solutions</option>
                          <option value="Personal">Personal</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="col-md-6 mb-4">
                        <label className="form-label">
                          Authentication Type
                        </label>
                        <select
                          className={`form-select mr-sm-2 ${errors.authentication && "is-invalid"}`}
                          {...register("authentication")}
                        >
                          <option value="">Select an option</option>
                          <option value="Password">With Password</option>
                          <option value="Connect Wallet">Connect Wallet</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6 mb-7">
                      <label className="form-label">Project Theme</label>
                      <select
                        className={`form-select mr-sm-2 ${errors.theme && "is-invalid"}`}
                        {...register("theme")}
                      >
                        <option value="">Select an option</option>
                      </select>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label className="form-label">Deposit Type</label>
                        <select
                          className={`form-select mr-sm-2 ${errors.deposit_type && "is-invalid"}`}
                          {...register("deposit_type")}
                        >
                          <option value="">Select an option</option>
                          <option value="Mannual Deposit">
                            Mannual Deposit
                          </option>
                          <option value="Gateway Deposit">
                            Gateway Deposit
                          </option>
                          <option value="dApp Deposit">dApp Deposit</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6 mb-7">
                      <label className="form-label">Withdrawal Type</label>
                      <select
                        className={`form-select mr-sm-2 ${errors.withdrawal_type && "is-invalid"}`}
                        {...register("withdrawal_type")}
                      >
                        <option value="">Select an option</option>
                        <option value="Mannual Withdrawal">
                          Mannual Withdrawal
                        </option>
                        <option value="Gateway Withdrawal">
                          Gateway Withdrawal
                        </option>
                        <option value="dApp Withdrawal">dApp Withdrawal</option>
                      </select>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label className="form-label">Currency</label>
                        <select
                          className={`form-select mr-sm-2 ${errors.currency && "is-invalid"}`}
                          {...register("currency")}
                        >
                          <option value="">Select an option</option>
                          <option value="USDT">USDT</option>
                          <option value="INR">INR</option>
                          <option value="USDT/Token">USDT/Token</option>
                          <option value="USDT/INR">USDT/INR</option>
                          <option value="Duel Currency">Duel Currency</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label className="form-label">Admin Theme</label>
                        <select
                          className={`form-select mr-sm-2 ${errors.admin_theme && "is-invalid"}`}
                          {...register("admin_theme")}
                        >
                          <option value="">Select an option</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label className="form-label">Project Type</label>
                        <select
                          className={`form-select mr-sm-2 ${errors.project_type && "is-invalid"}`}
                          {...register("project_type")}
                        >
                          <option value="">Select an option</option>
                          <option value="Website">Website</option>
                          <option value="Mobile App">Mobile App</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label className="form-label">Technology</label>
                        <select
                          className={`form-select mr-sm-2 ${errors.technology && "is-invalid"}`}
                          {...register("technology")}
                        >
                          <option value="">Select an option</option>
                          <option value="PHP/Laravel">PHP/Laravel</option>
                          <option value="PHP/React">PHP/React</option>
                          <option value="React/Node">React/Node</option>
                          <option value="Flutter/Laravel">
                            Flutter/Laravel
                          </option>
                          <option value="Flutter/Node">Flutter/Node</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div> */}
              {/* <div className="form-actions w-100 d-flex justify-content-end">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  Update Project
                </button>
              </div> */}
            </div>
            <div className="col-lg-4">
              {/* <div className="card">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between mb-7">
                    <h4 className="card-title">Status</h4>
                    <div
                      className={`p-2 h-100 ${statusColors} rounded-circle`}
                    ></div>
                  </div>
                  <form action="" className="form-horizontal">
                    <div>
                      <select
                        className="form-select mr-sm-2  mb-2"
                        id="inlineFormCustomSelect"
                        value={projectStatus}
                        onChange={(e) => changeProjectStatus(e.target.value)}
                      >
                        <option value="Open">Open</option>
                        <option value="Tested">Tested</option>
                        <option value="Given">Given</option>
                        <option value="Completed">Completed</option>
                      </select>
                      <p className="fs-2 mb-0">Set the project status.</p>
                    </div>
                  </form>
                </div>
              </div>

              <div className="card">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between mb-7">
                    <h4 className="card-title">Payment Details</h4>
                  </div>
                  <div>
                    <div className="table-responsive">
                      <table className="table table-bordered table-striped">
                        <thead className="table-light">
                          <tr>
                            <th style={{ width: "20%" }}>Date</th>
                            <th style={{ width: "30%" }}> Details</th>
                            <th className="text-end">Received </th>
                            <th className="text-end">Balance </th>
                          </tr>
                        </thead>
                        <tbody>
                          {dummyInstallments.map((installment) => (
                            <tr key={installment.id}>
                              <td>{installment.date}</td>
                              <td>{installment.bank}</td>
                              <td className="text-end text-success fw-bold">
                                ₹ {installment.received}
                              </td>
                              <td
                                className={`text-end fw-bold ${
                                  installment.balance === 0
                                    ? "text-success"
                                    : "text-danger"
                                }`}
                              >
                                ₹ {installment.balance}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div> */}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default EditStaff;
