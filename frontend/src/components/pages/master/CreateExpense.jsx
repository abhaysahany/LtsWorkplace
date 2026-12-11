import React, { useEffect, useMemo, useRef, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  createNewExpense,
  createNewTheme,
  getAllExpenses,
} from "../../../services/AuthServices";
import toast from "react-hot-toast";
import EditExpense from "./EditExpense";

const CreateExpense = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    reset,
  } = useForm();
  const [loading, setLoading] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [expenseData, setExpenseData] = useState({});
  const [show, setShow] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = (item) => {
    setShow(true);
    setExpenseData(item);
  };

  const loadExpenses = async () => {
    try {
      const response = await getAllExpenses();
      console.log(response.data.expenses);
      if (response.data.status == 200) {
        setExpenses(response.data.expenses);
      } else {
        toast.error("Failed to load expenses");
      }
    } catch (error) {
      console.log(error.response);
      toast.error("Failed to load expenses. Error: " + error.message);
    }
  };
  // creating new theme
  const onSubmit = async (data) => {
    //console.log(data);
    try {
      setLoading(true);
      const response = await createNewExpense(data);
      console.log(response);

      if (response.data.status == 201) {
        setLoading(false);
        toast.success(response.data.message);
        setExpenses([...expenses, response.data.expense]);
        reset();
      } else {
        setLoading(false);
        toast.error("Expenses Creation Failed");
      }
    } catch (error) {
      console.log(error.response.data);
      setLoading(false);
      if (error.response.data.status == 400) {
        const errors = error.response.data.errors;
        Object.keys(errors).forEach((field) => {
          setError(field, { message: errors[field][0] });
        });
      } else {
        toast.error("Expenses Creation Failed");
      }
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);
  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          <div className="card card-body py-3">
            <div className="row align-items-center">
              <div className="col-12">
                <div className="d-sm-flex align-items-center justify-space-between">
                  <h4 className="mb-4 mb-sm-0 card-title">Create Expenses</h4>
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
                        <Link to="/user/dashboard">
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
            <div className="col-lg-6 ">
              <div className="card">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-7">
                    <h4 className="card-title">Expense Form</h4>
                  </div>
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="mb-4">
                      <label className="form-label">Expense Name</label>
                      <input
                        type="text"
                        {...register("name", {
                          required: "Expense name field is required",
                        })}
                        className={`form-control ${errors.name && "is-invalid"}`}
                        placeholder="Expense Name"
                      />
                      {errors.name && (
                        <p className="invalid-feedback">
                          {errors.name.message}
                        </p>
                      )}
                    </div>
                    <div className="mb-4">
                      <label className="form-label">Expenses Type</label>
                      <select
                        className={`form-select mr-sm-2 ${errors.type && "is-invalid"}`}
                        {...register("type", {
                          required: "Expenses Type field is required",
                        })}
                      >
                        <option value="">Select an option</option>
                        <option value="Expenses">Expenses</option>
                        <option value="Assets">Assets</option>
                      </select>
                      {errors.type && (
                        <p className="invalid-feedback">
                          {errors.type.message}
                        </p>
                      )}
                    </div>
                    <div className="d-flex w-100 justify-content-end">
                      <button
                        type="submit"
                        className="btn bg-primary-subtle text-primary "
                      >
                        <span className="fs-4 me-1">+</span>
                        Create Expense
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
            <div className="col-lg-6 ">
              <div className="card">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-7">
                    <h4 className="card-title">Expenses Details</h4>
                  </div>
                  <div className="table-responsive mb-4 border rounded-1">
                    <table className="table text-nowrap mb-0 align-middle">
                      <thead className="text-dark fs-4">
                        <tr>
                          <th>
                            <h6 className="fs-4 fw-semibold mb-0">S.No</h6>
                          </th>
                          <th>
                            <h6 className="fs-4 fw-semibold mb-0">Expense</h6>
                          </th>
                          <th>
                            <h6 className="fs-4 fw-semibold mb-0">Type</h6>
                          </th>
                          <th>
                            <h6 className="fs-4 fw-semibold mb-0">Action</h6>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {expenses.map((expense, index) => (
                          <tr key={index}>
                            <td>
                              <h6 className="mb-0 fw-normal">{index + 1}</h6>
                            </td>
                            <td>
                              <p className="mb-0 fw-normal">{expense.name}</p>
                            </td>
                            <td>
                              <p className="mb-0 fw-normal">{expense.type}</p>
                            </td>
                            <td>
                              <div className="d-flex">
                                <a
                                  className="dropdown-item d-flex align-items-center gap-3 text-primary"
                                  onClick={() => handleShow(expense)}
                                >
                                  <i className="fs-4 ti ti-edit"></i>Edit
                                </a>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <EditExpense
        show={show}
        expenseData={expenseData}
        handleClose={handleClose}
        setExpenses={setExpenses}
        expenses={expenses}
      />
    </MainLayout>
  );
};

export default CreateExpense;
