import React, { useContext, useState } from "react";
import { apiUrl, userdata } from "../../config";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";
import toast from "react-hot-toast";
import { loginApi } from "../../services/AuthServices";
import { AuthContext } from "../../services/Auth";
import logo from "../../assets/images/logos/logo.png";

function UserLogin() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm();
  const [showPassword, setShowpassword] = useState(false);
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  
  const onSubmit = async (data) => {
    try {
      const response = await loginApi(data);
      if (response.data.status == 200) {
        const userData = {
          data: response.data.data,
          token: response.data.token,
        };
        localStorage.setItem("userData", JSON.stringify(userData));
        login(userData);
        navigate("/user/dashboard");
      } else {
        toast.error("LoginFailed");
      }
    } catch (error) {
      if (error.response.data.status == 401) {
        const errorMsg = error.response.data.message;
        toast.error(errorMsg);
        //console.log(errorMsg);
      } else if (error.response.data.status == 400) {
        //console.log(error.response.data.errors);
        const errors = error.response.data.errors;
        Object.keys(errors).forEach((field) => {
          setError(field, { message: errors[field][0] });
        });
      } else {
        toast.error("LoginFailed");
      }
    }
  };

  return (
    <>
      <div className="position-relative overflow-hidden text-bg-light min-vh-100 d-flex align-items-center justify-content-center">
        <div className="d-flex align-items-center justify-content-center w-100">
          <div className="row justify-content-center w-100">
            <div className="col-md-8 col-lg-6 col-xxl-3">
              <div className="card mb-0">
                <div className="card-body">
                  <div className="d-flex flex-column align-items-center justify-content-center">
                    <a
                      href="javascript:void(0)"
                      className="text-nowrap logo-img text-center  py-2 w-100"
                    >
                      <img
                        src={logo}
                        alt="Lifeleads"
                        style={{ maxHeight: "55px", maxWidth: "240px", width: "auto" }}
                      />
                    </a>
                    <h5 className="mt-2">Lifeleads Admins</h5>
                    <p className="text-center">Welcome Back</p>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="mb-3">
                      <label htmlFor="email" className="form-label">
                        User Email
                      </label>
                      <input
                        type="email"
                        className={`form-control ${errors.email && "is-invalid"}`}
                        id="email"
                        placeholder="Enter User Email"
                        {...register("email", {
                          required: "This email field is required",
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: "Invalid email address",
                          },
                        })}
                      />
                      {errors.email && (
                        <p className="invalid-feedback">
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                    <div className="mb-4">
                      <label htmlFor="password" className="form-label">
                        Password
                      </label>
                      {/* <input
                                                    type="password"
                                                    className={`form-control ${errors.password && 'is-invalid'}`}
                                                    id="password"
                                                    placeholder='Enter User Password'
                                                    {
                                                    ...register('password', {
                                                        "required": "this password field is required"
                                                    })
                                                    }
                                                />
                                                { <FaRegEye /> 
                                                    errors.password && <p className='invalid-feedback'>{errors.password.message}</p>
                                                } */}
                      <div className="input-group mb-3">
                        <input
                          type={showPassword ? "text" : "password"}
                          {...register("password", {
                            required: "this password field is required",
                          })}
                          className={`form-control ${errors.password && "is-invalid"}`}
                          placeholder="Enter Password"
                        />
                        <span
                          className="input-group-text"
                          onClick={() => setShowpassword(!showPassword)}
                        >
                          {showPassword ? <FaRegEye /> : <FaRegEyeSlash />}
                        </span>
                        {errors.password && (
                          <p className="invalid-feedback">
                            {errors.password.message}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className=" text-end mb-4 w-100">
                      <Link
                        className="text-primary fw-bold "
                        to="/forget-password"
                      >
                        Forgot Password ?
                      </Link>
                    </div>
                    <button className="btn btn-primary w-100 py-8 fs-4 mb-4 rounded-2">
                      Sign In
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default UserLogin;
