import React from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";

const ViewTask = ({ show, handleClose, taskData }) => {
  return (
    <Modal show={show} onHide={handleClose}>
      <Modal.Header closeButton>
        <Modal.Title>Task Details</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {taskData.description ? (
          <div
            className="d-block border rounded p-2"
            style={{ backgroundColor: "#f8f9fa" }}
          >
            <div dangerouslySetInnerHTML={{ __html: taskData.description }} />
          </div>
        ) : (
          <p className="text-muted">No Description available</p>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ViewTask;
