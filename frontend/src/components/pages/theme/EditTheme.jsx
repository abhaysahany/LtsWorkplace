import React, { useEffect, useState } from "react";
import { Modal, Button } from "react-bootstrap";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { updateTheme } from "../../../services/AuthServices";
import { FaPalette, FaSave } from "react-icons/fa";

const EditTheme = ({ show, themeData, handleClose, setThemes, themes }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await updateTheme(data, themeData);
      if (response.data.status === 200) {
        const updatedThemes = themes.map((theme) =>
          theme.id == response.data.theme.id
            ? { ...theme, name: response.data.theme.name }
            : theme
        );
        setThemes(updatedThemes);
        toast.success(response.data.message || "Theme updated successfully!");
        handleClose();
      } else {
        toast.error("Theme update failed");
      }
    } catch (error) {
      console.error("Error updating theme:", error);
      toast.error(error.response?.data?.message || "Failed to update theme");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (themeData) {
      reset({
        name: themeData.name || "",
      });
    }
  }, [themeData, reset]);

  return (
    <Modal show={show} onHide={handleClose} centered>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Modal.Header
          closeButton
          style={{ background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)", color: "#fff" }}
        >
          <Modal.Title className="text-white fw-bold fs-4 d-flex align-items-center gap-2">
            <FaPalette className="text-primary" /> Edit Theme Template
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4 bg-light">
          <div className="card border-0 shadow-sm rounded-3 p-3 bg-white mb-0">
            <label className="form-label fw-semibold text-dark fs-2 mb-1">
              Theme Template Name <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              {...register("name", {
                required: "Theme name is required",
              })}
              className={`form-control ${errors.name ? "is-invalid" : ""}`}
              placeholder="Theme Name"
            />
            {errors.name && (
              <p className="text-danger fs-1 mt-1 mb-0">{errors.name.message}</p>
            )}
            <small className="text-muted fs-1 d-block mt-2">
              Updates will automatically propagate to any projects referencing this theme.
            </small>
          </div>
        </Modal.Body>
        <Modal.Footer className="bg-white">
          <Button variant="outline-secondary" className="rounded-pill px-3" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="primary" className="rounded-pill px-4 shadow-sm" type="submit" disabled={loading}>
            {loading ? "Saving..." : <><FaSave className="me-1" /> Save Changes</>}
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
};

export default EditTheme;
