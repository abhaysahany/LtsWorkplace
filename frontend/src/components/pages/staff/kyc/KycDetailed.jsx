import React, { useEffect, useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import { Link, useParams } from "react-router-dom";
import {
  getAllStaffKyc,
  updateStaffKYC,
} from "../../../../services/AuthServices";
import { apiUrl } from "../../../../config";
import toast from "react-hot-toast";

const KycDetailed = () => {
  const { id } = useParams();
  const [staffKyc, setStaffKyc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const apiBase = apiUrl.replace(/\/api\/?$/, "");

  const getImageUrl = (fileName) => {
    if (!fileName) return null;
    if (fileName.startsWith("http")) return fileName;
    return `${apiBase}/uploads/staff/${fileName}`;
  };

  const fetchStaffKyc = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getAllStaffKyc();
      const record = response.data.data.find(
        (item) => String(item.id) === String(id),
      );

      if (!record) {
        setError("KYC record not found.");
      } else {
        setStaffKyc(record);
      }
    } catch (err) {
      console.error(err);
      setError("Unable to load KYC details. Please try again.");
    }

    setLoading(false);
  };

  const handleApproveKyc = async () => {
    const data = { kyc_status: "Approved" };
    try {
      const response = await updateStaffKYC(data, id);
      console.log(response);

      if (response.data.status === 200) {
        toast.success("KYC approved successfully");
        fetchStaffKyc(); // Refresh data
      } else {
        toast.error("Failed to approve KYC");
      }
    } catch (error) {
      toast.error("Error approving KYC");
    }
  };

  const handleRejectKyc = async () => {
    const data = { kyc_status: "Rejected" };
    try {
      const response = await updateStaffKYC(data, id);
      if (response.data.status === 200) {
        toast.success("KYC rejected successfully");
        fetchStaffKyc(); // Refresh data
      } else {
        toast.error("Failed to reject KYC");
      }
    } catch (error) {
      toast.error("Error rejecting KYC");
    }
  };

  useEffect(() => {
    fetchStaffKyc();
  }, [id]);

  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          <div className="card card-body py-3">
            <div className="row align-items-center">
              <div className="col-12">
                <div className="d-sm-flex align-items-center justify-space-between">
                  <h4 className="mb-4 mb-sm-0 card-title">Staff KYC Details</h4>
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
                                  />
                                  <path strokeLinecap="round" d="M12 15v3" />
                                </g>
                              </svg>
                            </template>
                          </iconify-icon>
                        </span>
                      </li>
                      <li className="breadcrumb-item">
                        <Link
                          to="/staff/staff-details"
                          className="text-muted text-decoration-none d-flex"
                        >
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
                <div className="card-body" style={{ overflow: "auto" }}>
                  {loading ? (
                    <div className="text-center py-5">Loading...</div>
                  ) : error ? (
                    <div className="alert alert-danger">{error}</div>
                  ) : (
                    staffKyc && (
                      <>
                        <div className="row mb-4">
                          <div className="col-md-6 mb-3">
                            <div className="border rounded p-3 h-100">
                              <h5 className="mb-3">Staff Information</h5>
                              <div className="mb-2">
                                <strong>Name:</strong>{" "}
                                {staffKyc.staff?.name || "-"}
                              </div>
                              <div className="mb-2">
                                <strong>Email:</strong>{" "}
                                {staffKyc.staff?.email || "-"}
                              </div>
                              <div className="mb-2">
                                <strong>Mobile:</strong>{" "}
                                {staffKyc.staff?.mobile || "-"}
                              </div>
                              <div className="mb-2">
                                <strong>Status:</strong>{" "}
                                {staffKyc.status || "-"}
                              </div>
                            </div>
                          </div>

                          <div className="col-md-6 mb-3">
                            <div className="border rounded p-3 h-100">
                              <h5 className="mb-3">KYC Details</h5>
                              <div className="mb-2">
                                <strong>Aadhar Number:</strong>{" "}
                                {staffKyc.aadhar_number || "-"}
                              </div>
                              <div className="mb-2">
                                <strong>PAN Number:</strong>{" "}
                                {staffKyc.pan_number || "-"}
                              </div>
                              <div className="mb-2">
                                <strong>Bank Name:</strong>{" "}
                                {staffKyc.bank_name || "-"}
                              </div>
                              <div className="mb-2">
                                <strong>Account Holder:</strong>{" "}
                                {staffKyc.account_holder_name || "-"}
                              </div>
                              <div className="mb-2">
                                <strong>Account Number:</strong>{" "}
                                {staffKyc.bank_account || "-"}
                              </div>
                              <div className="mb-2">
                                <strong>IFSC:</strong>{" "}
                                {staffKyc.ifsc_code || "-"}
                              </div>
                              <div className="mb-2">
                                <strong>UPI ID:</strong>{" "}
                                {staffKyc.upi_id || "-"}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="row mb-4">
                          <div className="col-lg-6 mb-3">
                            <div className="border rounded p-3 text-center h-100">
                              <h5 className="mb-3">Aadhar Front</h5>
                              {staffKyc.aadhar_front_image ? (
                                <img
                                  src={getImageUrl(staffKyc.aadhar_front_image)}
                                  alt="Aadhar Front"
                                  className="img-fluid rounded"
                                  style={{ maxHeight: "300px" }}
                                />
                              ) : (
                                <div className="text-muted">Not uploaded</div>
                              )}
                            </div>
                          </div>
                          <div className="col-lg-6 mb-3">
                            <div className="border rounded p-3 text-center h-100">
                              <h5 className="mb-3">Aadhar Back</h5>
                              {staffKyc.aadhar_back_image ? (
                                <img
                                  src={getImageUrl(staffKyc.aadhar_back_image)}
                                  alt="Aadhar Back"
                                  className="img-fluid rounded"
                                  style={{ maxHeight: "300px" }}
                                />
                              ) : (
                                <div className="text-muted">Not uploaded</div>
                              )}
                            </div>
                          </div>
                        </div>

                        {staffKyc.status === "Pending" && (
                          <div className="row mt-4">
                            <div className="col-12">
                              <div className="d-flex gap-3">
                                <button
                                  className="btn btn-success"
                                  onClick={handleApproveKyc}
                                >
                                  Approve KYC
                                </button>
                                <button
                                  className="btn btn-danger"
                                  onClick={handleRejectKyc}
                                >
                                  Reject KYC
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default KycDetailed;
