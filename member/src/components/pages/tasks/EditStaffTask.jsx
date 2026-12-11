import React, { useEffect, useMemo, useRef, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  getAllProjects,
  getTaskData,
  updateTaskData,
} from "../../../services/AuthServices";
import JoditEditor from "jodit-react";
import toast from "react-hot-toast";

const EditStaffTask = ({ placeholder }) => {
  const [loading, setLoading] = useState();
  const [projects, setProjects] = useState([]);
  const [staffs, setStaffs] = useState([]);
  const [task, setTask] = useState([]);
  const navigate = useNavigate();
  const params = useParams();
  const editor = useRef(null);
  const [content, setContent] = useState("");

  const config = useMemo(
    () => ({
      readonly: false, // all options from https://xdsoft.net/jodit/docs/,
      placeholder: placeholder || "",
    }),
    [placeholder],
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    reset,
    setValue,
  } = useForm({
    defaultValues: {
      title: "",
      description: "",
      project: "",
      staff: "",
      type: "",
      priority: "",
      status: "",
      due_date: "",
    },
  });
  const fetchSingleTask = async (id) => {
    console.log();

    setLoading(true);
    try {
      const response = await getTaskData(id);
      console.log(response.data);
      // setLoading(false);
      if (response.data.status == 200) {
        console.log(response.data.task);
        // setTask(response.data.task);
        reset({
          title: response.data.task.title,
          description: response.data.task.description,
          project: response.data.task.project_id,
          staff: response.data.task.staff_id,
          progress: response.data.task.progress,
          type: response.data.task.type,
          priority: response.data.task.priority,
          status: response.data.task.status,
          due_date: response.data.task.due_date,
        });
        setContent(response.data.task.description);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await getAllProjects();
      //console.log(response.data);
      setProjects(response.data.data);
      setLoading(false);
    } catch (error) {
      console.log(error);
    }
  };

  const onSubmit = async (data) => {
    //console.log(data);
    try {
      const response = await updateTaskData(data, params.id);
      console.log(response.data);
      if (response.data.status == 200) {
        console.log(response);
        toast.success(response.data.message);
        //navigate("/task/edit-task/" + params.id);
      }
    } catch (error) {
      console.log(error.response);
      // if (error.response.data.status == 400) {
      //   const errors = error.response.errors;
      //   Object.keys(errors).forEach((field) => {
      //     setError(field, { message: errors[field][0] });
      //   });
      // }
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchSingleTask(params.id);
  }, [params.id]);
  return (
    <MainLayout>
      <div className="body-wrapper">
        <div className="container-fluid">
          <div className="card card-body py-3">
            <div className="row align-items-center">
              <div className="col-12">
                <div className="d-sm-flex align-items-center justify-space-between">
                  <h4 className="mb-4 mb-sm-0 card-title">Edit Task</h4>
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
                        <Link to="/tasks/new-tasks">
                          <span className="badge fw-medium fs-2 bg-primary-subtle text-primary">
                            Task Details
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
            <div className="col-lg-12 ">
              <div className="card">
                <div className="card-header d-flex bg-primary align-items-center gap-2">
                  <i className="ti ti-user-circle me-2 fs-6"></i>
                  <span className="card-title d-block">Edit TASK</span>
                </div>
                <div className="card-body">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="row">
                      {/* Task Name */}
                      <div className="col-lg-12 mb-3">
                        <label className="form-label">Task Title</label>
                        <input
                          type="text"
                          className={`form-select ${errors.title && "is-invalid"}`}
                          {...register("title", {
                            required: "Task title field is required",
                          })}
                          placeholder="Enter Task title"
                        />
                        {errors.title && (
                          <p className="invalid-feedback d-block">
                            {errors.title.message}
                          </p>
                        )}
                      </div>

                      <div className="col-lg-12 mb-3">
                        <label className="form-label">Task Description</label>
                        <input
                          type="hidden"
                          {...register("description", {
                            required: "Description field is required",
                          })}
                          value={content}
                        />
                        <JoditEditor
                          ref={editor}
                          value={content}
                          config={config}
                          tabIndex={1} // tabIndex of textarea
                          onBlur={(newContent) => {
                            setContent(newContent);
                            setValue("description", newContent);
                          }}
                          onChange={(newContent) => {
                            setContent(newContent);
                            setValue("description", newContent);
                          }}
                        />
                        {errors.description && (
                          <p className="invalid-feedback d-block">
                            {errors.description.message}
                          </p>
                        )}
                      </div>

                      {/* Project Selection */}
                      <div className="col-lg-6 mb-3">
                        <label className="form-label">Project</label>
                        <select
                          {...register("project", {
                            required: "Project field is required",
                          })}
                          className={`form-select ${errors.project && "is-invalid"}`}
                        >
                          <option value="">Select Project</option>
                          {projects.map((project, index) => (
                            <option value={project.id} key={index}>
                              {project.name}
                            </option>
                          ))}
                        </select>
                        {errors.project && (
                          <p className="invalid-feedback">
                            {errors.project.message}
                          </p>
                        )}
                      </div>
                      {/* Assign To */}
                      <div className="col-lg-6 mb-3">
                        <label className="form-label">Progress (in %)</label>
                        <input
                          type="text"
                          className={`form-control ${errors.progress && "is-invalid"}`}
                          {...register("progress", {
                            required: "Progress field is required",
                          })}
                        />

                        {errors.progress && (
                          <p className="invalid-feedback">
                            {errors.progress.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="row">
                      {/* Type Selection */}
                      <div className="col-lg-6 mb-3">
                        <label className="form-label">Type</label>
                        <select
                          className={`form-select ${errors.type && "is-invalid"}`}
                          {...register("type", {
                            required: "Task Type field is required",
                          })}
                        >
                          <option value="">Select Type</option>
                          <option value="Project">Project</option>
                          <option value="Addon">Addon</option>
                        </select>
                        {errors.type && (
                          <p className="invalid-feedback">
                            {errors.type.message}
                          </p>
                        )}
                      </div>
                      {/* Status */}
                      <div className="col-lg-6 mb-3">
                        <label className="form-label">Status</label>
                        <select
                          className={`form-select ${errors.status && "is-invalid"}`}
                          {...register("status", {
                            required: "Status field is required",
                          })}
                        >
                          <option value="">Select Status</option>
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                        {errors.status && (
                          <p className="invalid-feedback">
                            {errors.status.message}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Action Tab */}
                    <div className="row mt-4">
                      <div className="col-12">
                        <div className="d-flex gap-2 justify-content-end">
                          <button type="submit" className="btn btn-primary">
                            <i className="bi bi-check-circle"></i> Update Task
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
    </MainLayout>
  );
};

export default EditStaffTask;
