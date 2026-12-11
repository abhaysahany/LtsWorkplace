import React from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/images/logos/logo.png";

function ForgetPassword() {
  return (
    <>
      <div id="page-wrapper">
        <div className="position-relative overflow-hidden text-bg-light min-vh-100 w-100 d-flex align-items-center justify-content-center">
          <div className="d-flex align-items-center justify-content-center w-100">
            <div className="row justify-content-center w-100 my-5 my-xl-0">
              <div className="col-md-4 d-flex flex-column justify-content-center">
                <div className="card mb-0 bg-body auth-login m-auto w-100 shadow-lg">
                  <div className="row gx-0 justify-content-center">
                    <div className="card-body">
                      <Link
                        to="/"
                        className="text-nowrap logo-img d-block mb-4 w-100 text-center"
                      >
                        <img
                          src={logo}
                          className="thumb-img"
                          alt="Lifeleads Logo"
                          style={{ maxHeight: "55px", maxWidth: "240px", width: "auto" }}
                        />
                      </Link>
                      <p className="text-muted">
                        Please enter the email address associated with your
                        account and We will email you a link to reset your
                        password.
                      </p>
                      <form>
                        <div className="mb-3">
                          <label for="text-email" className="form-label">
                            Email Address
                          </label>
                          <input
                            type="email"
                            className="form-control"
                            id="text-email"
                            placeholder="Enter your email"
                            aria-describedby="emailHelp"
                          />
                        </div>

                        <button className="btn btn-dark w-100 py-8 mb-4 rounded-1">
                          Forgot Password
                        </button>
                        <Link
                          to="/"
                          className="btn bg-primary-subtle text-primary w-100 py-8 mb-4 rounded-1"
                        >
                          Back to Login
                        </Link>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ForgetPassword;
