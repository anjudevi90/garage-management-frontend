import React from 'react';
import { Modal, Button } from 'react-bootstrap';

const ConfirmDeleteModal = ({ 
  show, 
  onHide, 
  jobToDelete, 
  confirmDeleteJob 
}) => {
  return (
    <Modal 
      show={show} 
      onHide={onHide}
      size="md"
      centered
      className="delete-confirm-modal"
    >
      <Modal.Header closeButton className="bg-danger text-white">
        <Modal.Title className="d-flex align-items-center">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          Confirm Job Deletion
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="text-center py-4">
        <div className="mb-3">
          <i className="bi bi-trash text-danger" style={{ fontSize: '3rem' }}></i>
        </div>
        <h5 className="text-danger mb-3">Are you sure you want to delete this job?</h5>
        <p className="text-muted mb-0">
          This action cannot be undone. The job and all its associated data will be permanently removed from the system.
        </p>
        {jobToDelete && (
          <div className="mt-3 p-3 bg-light rounded">
            <small className="text-muted">
              <strong>Job ID:</strong> {jobToDelete.slice(-6)}
            </small>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
        <Button 
          variant="secondary" 
          onClick={onHide}
          className="w-100 w-sm-auto"
          size="lg"
        >
          <i className="bi bi-x-circle me-1"></i>
          Cancel
        </Button>
        <Button 
          variant="danger" 
          onClick={confirmDeleteJob}
          className="w-100 w-sm-auto"
          size="lg"
        >
          <i className="bi bi-trash me-1"></i>
          Delete Job
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ConfirmDeleteModal;
