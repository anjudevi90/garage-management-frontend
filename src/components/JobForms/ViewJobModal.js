import React from 'react';
import { Modal, Button, Row, Col, Badge } from 'react-bootstrap';

const ViewJobModal = ({ 
  show, 
  onHide, 
  selectedJob, 
  getStatusBadge,
  canViewClientDetails 
}) => {
  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Job Details</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {selectedJob && (
          <Row>
            <Col md={6}>
              <h6>Client Information</h6>
              <p><strong>Name:</strong> {selectedJob.clientName}</p>
              {canViewClientDetails() && (
                <>
                  <p><strong>Phone:</strong> {selectedJob.clientPhone}</p>
                  <p><strong>Address:</strong> {selectedJob.clientAddress}</p>
                </>
              )}
              
              <h6 className="mt-3">Vehicle Information</h6>
              <p><strong>Make:</strong> {selectedJob.vehicleMake}</p>
              <p><strong>Model:</strong> {selectedJob.vehicleModel}</p>
              <p><strong>Year:</strong> {selectedJob.vehicleYear}</p>
              <p><strong>Vehicle Number:</strong> {selectedJob.licensePlate}</p>
            </Col>
            <Col md={6}>
              <h6>Job Information</h6>
              <p><strong>Type:</strong> {selectedJob.jobType}</p>
              <p><strong>Description:</strong> {selectedJob.jobDescription}</p>
              <p><strong>Priority:</strong> {selectedJob.priority}</p>
              <p><strong>Status:</strong> {getStatusBadge(selectedJob.status)}</p>
              <p><strong>Assigned To:</strong> {selectedJob.assignedMechanic?.username || 'Unassigned'}</p>
            </Col>
          </Row>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ViewJobModal;
