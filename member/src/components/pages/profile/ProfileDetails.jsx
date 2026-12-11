import React, { useContext, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { AuthContext } from "../../../services/Auth";
import { updateStaffProfile } from "../../../services/AuthServices";
import toast from "react-hot-toast";
import "filepond/dist/filepond.min.css";
import FilePondPluginImageExifOrientation from "filepond-plugin-image-exif-orientation";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import FilePondPluginFileValidateType from "filepond-plugin-file-validate-type";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import { FilePond, registerPlugin } from "react-filepond";
import { apiUrl, getToken } from "../../../config";
registerPlugin(
  FilePondPluginImageExifOrientation,
  FilePondPluginImagePreview,
  FilePondPluginFileValidateType,
);

const ProfileDetails = () => {
  const { staff, updateStaff } = useContext(AuthContext);
  const [files, setFiles] = useState([]);
  const {
    register,
    handleSubmit,
    formState: { errors },
    setErrors,
    reset,
  } = useForm({
    defaultValues: {
      name: staff?.data?.name || "",
      email: staff?.data?.email || "",
      mobile: staff?.data?.mobile || "",
      place: staff?.data?.place || "",
      address: staff?.data?.address || "",
    },
  });

  const updateData = async (data) => {
    try {
      const response = await updateStaffProfile(data, staff.data.id);
      console.log(response.data.message);
      updateStaff(response.data.data);
      toast.success(response.data.message || "Profile updated successfully");
    } catch (error) {
      toast.error(error.response || "Failed to update profile");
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
                  <h4 className="mb-4 mb-sm-0 card-title">Profile Details</h4>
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
                        <Link
                          to="/staff/update-kyc"
                          className="text-decoration-none"
                        >
                          <span className="badge fw-medium fs-2 bg-primary-subtle text-primary">
                            Update KYC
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
            <div className="card-header d-flex bg-primary align-items-center gap-2">
              <i className="ti ti-user-circle me-2 fs-6"></i>
              <span className="card-title d-block">Profile</span>
            </div>

            <div className="card-body">
              <div className="row">
                <div className="col-lg-4 d-flex align-items-stretch">
                  <div className="card w-100 border position-relative overflow-hidden">
                    <div className="card-body p-4">
                      <h4 className="card-title">Change Profile</h4>
                      <p className="card-subtitle mb-4">
                        Change your profile picture from here
                      </p>
                      <div className="text-center">
                        <FilePond
                          acceptedFileTypes={[
                            "image/jpeg",
                            "image/jpg",
                            "image/png",
                          ]}
                          credits={false}
                          files={files}
                          onupdatefiles={setFiles}
                          allowMultiple={false}
                          maxFiles={1}
                          server={{
                            process: {
                              url: `${apiUrl}/save-staff-image/${staff.data.id}`,
                              method: "POST",
                              headers: {
                                Authorization: `Bearer ${getToken()}`,
                              },
                              onload: (response) => {
                                response = JSON.parse(response);
                                console.log(response.data.staff_small_image);
                                toast.success(response.message);
                                const updateStaffData = {
                                  ...staff,
                                  staff_small_image:
                                    response.data.staff_small_image,
                                };
                                updateStaff(updateStaffData);
                                setFiles([]);
                              },
                              onerror: (errors) => {
                                console.log(errors);
                              },
                            },
                          }}
                          name="image"
                          labelIdle='Drag & Drop your files or <span class="filepond--label-action">Browse</span>'
                        />
                        {staff.data.staff_small_image && (
                          <img
                            src={staff.data.staff_small_image}
                            className="w-75 rounded "
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-8">
                  <div className="card w-100 border position-relative overflow-hidden mb-0">
                    <div className="card-body p-4">
                      <h4 className="card-title">Personal Details</h4>
                      <p className="card-subtitle mb-4">
                        To change your personal detail , edit and save from here
                      </p>
                      <form onSubmit={handleSubmit(updateData)}>
                        <div className="row">
                          <div className="col-lg-6">
                            <div className="mb-3">
                              <label
                                htmlFor="exampleInputtext"
                                className="form-label"
                              >
                                Your Name
                              </label>
                              <input
                                type="text"
                                className={`form-control ${errors.name ? "is-invalid" : ""}`}
                                {...register("name", {
                                  required: "Name is required",
                                })}
                                placeholder="Enter Name"
                              />
                            </div>
                            <div className="mb-3">
                              <label
                                htmlFor="exampleInputtext1"
                                className="form-label"
                              >
                                Email
                              </label>
                              <input
                                type="email"
                                className={`form-control ${errors.email ? "is-invalid" : ""}`}
                                {...register("email", {
                                  required: "Email is required",
                                })}
                                placeholder="Enter Email"
                              />
                            </div>
                          </div>
                          <div className="col-lg-6">
                            <div className="mb-3">
                              <label
                                htmlFor="exampleInputtext2"
                                className="form-label"
                              >
                                Mobile
                              </label>
                              <input
                                type="text"
                                className={`form-control ${errors.mobile ? "is-invalid" : ""}`}
                                {...register("mobile", {
                                  required: "Mobile is required",
                                })}
                                placeholder="Enter Mobile"
                              />
                            </div>
                            <div className="mb-3">
                              <label
                                htmlFor="exampleInputtext3"
                                className="form-label"
                              >
                                Place
                              </label>
                              <input
                                type="text"
                                className={`form-control ${errors.place ? "is-invalid" : ""}`}
                                {...register("place", {
                                  required: "Place is required",
                                })}
                                placeholder="Enter Place"
                              />
                            </div>
                          </div>
                          <div className="col-12">
                            <div>
                              <label
                                htmlFor="exampleInputtext4"
                                className="form-label"
                              >
                                Address
                              </label>
                              <input
                                type="text"
                                className={`form-control ${errors.address ? "is-invalid" : ""}`}
                                {...register("address", {
                                  required: "Address is required",
                                })}
                                placeholder="Enter Address"
                              />
                            </div>
                          </div>
                          <div className="col-12">
                            <div className="d-flex align-items-center justify-content-end mt-4 gap-6">
                              <button className="btn btn-primary" type="submit">
                                Update Profile
                              </button>
                            </div>
                          </div>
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

export default ProfileDetails;
