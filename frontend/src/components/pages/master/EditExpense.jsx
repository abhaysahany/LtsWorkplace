import React, { useEffect, useState } from "react";
import { Modal, Button } from "react-bootstrap";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { updateExpense } from "../../../services/AuthServices";

const EditExpense = ({
  show,
  expenseData,
  handleClose,
  setExpenses,
  expenses,
}) => {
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
      const response = await updateExpense(data, expenseData.id);
      if (response.data.status === 200) {
        const updatedExpenses = expenses.map((expense) =>
          expense.id == response.data.expense.id
            ? {
                ...expenses,
                name: response.data.expense.name,
                type: response.data.expense.type,
                id: response.data.expense.id,
              }
            : expense,
        );
        setExpenses(updatedExpenses);
        toast.success(response.data.message);
        handleClose();
      } else {
        toast.error("Expense updation Failed");
      }
    } catch (error) {
      console.error("Error updating expense:", error);
      toast.error(error.response?.data?.message || "Failed to update Expense");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (expenseData) {
      reset({
        name: expenseData.name,
        type: expenseData.type,
      });
    }
  }, [expenseData, reset]);
  return (
    <Modal show={show} onHide={handleClose}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Expense</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-4">
            <label className="form-label">Expense Name</label>
            <input
              type="text"
              {...register("name", {
                required: "Theme name field is required",
              })}
              className={`form-control ${errors.name && "is-invalid"}`}
              placeholder="Theme Name"
            />
            {errors.name && (
              <p className="invalid-feedback">{errors.name.message}</p>
            )}
            <p className="fs-2">
              A Theme name is required and recommended to be unique.
            </p>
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
              <p className="invalid-feedback">{errors.type.message}</p>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            Save Changes
          </Button>
        </Modal.Footer>
      </form>
    </Modal>
  );
};

export default EditExpense;
