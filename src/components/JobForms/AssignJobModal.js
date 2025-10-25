import React from 'react';
import { Modal, Form, Button } from 'react-bootstrap';

const AssignJobModal = ({ 
  show, 
  onHide, 
  jobToAssign, 
  mechanics, 
  handleAssignJob 
}) => {
  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>Assign Job to Mechanic</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {jobToAssign && (
          <div className="mb-3">
            <h6>Job Details:</h6>
            <p><strong>Client:</strong> {jobToAssign.clientName}</p>
            <p><strong>Vehicle:</strong> {jobToAssign.vehicleMake} {jobToAssign.vehicleModel}</p>
            <p><strong>Job Type:</strong> {jobToAssign.jobType}</p>
          </div>
        )}
        <Form.Group>
          <Form.Label>Select Mechanic:</Form.Label>
          <Form.Select
            onChange={(e) => {
              if (e.target.value) {
                handleAssignJob(jobToAssign._id, e.target.value);
              }
            }}
          >
            <option value="">Choose a mechanic...</option>
            {mechanics.map((mechanic) => (
              <option key={mechanic._id} value={mechanic._id}>
                {mechanic.username} - {mechanic.specialization}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Cancel
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default AssignJobModal;
