import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Modal, Form, Alert } from 'react-bootstrap';
import apiClient from '../api/axios';
import { toast } from 'react-toastify';

const Mechanics = () => {
  const [mechanics, setMechanics] = useState([]);
  const [showModal, setShowModal] = useState(false);
  // Single update modal replaces previous salary/password modals
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedMechanic, setSelectedMechanic] = useState(null);
  const [mechanicToUpdate, setMechanicToUpdate] = useState(null);
  const [newSalary, setNewSalary] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [updateType, setUpdateType] = useState(''); // 'salary' or 'password'
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState('');

  useEffect(() => {
    fetchMechanics();
    // Get user role from token
    const token = localStorage.getItem('token');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setUserRole(payload.role);
    }
  }, []);

  const fetchMechanics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await apiClient.get('/api/mechanics', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMechanics(response.data);
    } catch (error) {
      toast.error('Failed to fetch mechanics');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMechanic = async (formData) => {
    try {
      const token = localStorage.getItem('token');
      await apiClient.post('/api/mechanics', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Mechanic created successfully');
      setShowModal(false);
      fetchMechanics();
    } catch (error) {
      toast.error('Failed to create mechanic');
    }
  };

  const handleUpdateSalary = async (mechanicId, newSalary) => {
    try {
      const token = localStorage.getItem('token');
      await apiClient.patch(`/api/mechanics/${mechanicId}/salary`, 
        { salary: newSalary },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Salary updated successfully');
      setShowUpdateModal(false);
      setMechanicToUpdate(null);
      setNewSalary('');
      fetchMechanics();
    } catch (error) {
      toast.error('Failed to update salary');
    }
  };

  const openUpdateModal = (mechanic, type) => {
    setMechanicToUpdate(mechanic);
    setUpdateType(type);
    if (type === 'salary') {
      setNewSalary(mechanic.salary.toString());
    } else {
      setNewPassword('');
    }
    setShowUpdateModal(true);
  };

  const handleUpdatePassword = async (mechanicId, newPassword) => {
    try {
      const token = localStorage.getItem('token');
      await apiClient.patch(`/api/mechanics/${mechanicId}/password`, 
        { password: newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Password updated successfully');
      setShowUpdateModal(false);
      setMechanicToUpdate(null);
      setNewPassword('');
    } catch (error) {
      toast.error('Failed to update password');
    }
  };

  const handleSalarySubmit = (e) => {
    e.preventDefault();
    if (mechanicToUpdate && newSalary && !isNaN(newSalary)) {
      handleUpdateSalary(mechanicToUpdate._id, parseFloat(newSalary));
    }
  };

  const handleUpdateSubmit = (e) => {
    e.preventDefault();
    if (updateType === 'salary') {
      if (mechanicToUpdate && newSalary && !isNaN(newSalary)) {
        handleUpdateSalary(mechanicToUpdate._id, parseFloat(newSalary));
      }
    } else if (updateType === 'password') {
      if (mechanicToUpdate && newPassword && newPassword.length >= 6) {
        handleUpdatePassword(mechanicToUpdate._id, newPassword);
      } else {
        toast.error('Password must be at least 6 characters');
      }
    }
  };

  const getStatusBadge = (isActive) => {
    return <Badge bg={isActive ? 'success' : 'danger'}>{isActive ? 'Active' : 'Inactive'}</Badge>;
  };

  const canManageMechanics = () => {
    return userRole === 'superadmin' || userRole === 'admin';
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4">
      <Row>
        <Col>
          <Card>
            <Card.Header className="p-0">
              {/* Mobile Header */}
              <div className="d-lg-none">
                <div className="card-header-mobile">
                  <h4 className="mb-0 text-white">Mechanics Management</h4>
                </div>
                {canManageMechanics() && (
                  <div className="card-actions-mobile">
                    <Button variant="primary" onClick={() => setShowModal(true)} size="sm" className="mobile-action-btn">
                      <i className="bi bi-plus-circle me-1"></i>
                      Add Mechanic
                    </Button>
                  </div>
                )}
              </div>
              
              {/* Desktop Header */}
              <div className="d-none d-lg-flex justify-content-between align-items-center p-3">
              <h4 className="mb-0">Mechanics Management</h4>
              {canManageMechanics() && (
                <Button variant="primary" onClick={() => setShowModal(true)}>
                  <i className="bi bi-plus-circle me-2"></i>Add Mechanic
                </Button>
              )}
              </div>
            </Card.Header>
            <Card.Body>
              {/* Desktop Table View */}
              <div className="d-none d-lg-block">
              <div className="table-responsive">
                <Table striped hover>
                  <thead>
                    <tr>
                      <th>Employee ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Specialization</th>
                      <th>Salary</th>
                      <th>Jobs Completed</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mechanics.map((mechanic) => (
                      <tr key={mechanic._id}>
                        <td>{mechanic.employeeId}</td>
                        <td>{mechanic.username}</td>
                        <td>{mechanic.email}</td>
                        <td>{mechanic.phone}</td>
                        <td>{mechanic.specialization || 'N/A'}</td>
                        <td>₹{mechanic.salary}</td>
                        <td>{mechanic.totalJobsCompleted}</td>
                        <td>{getStatusBadge(mechanic.isActive)}</td>
                        <td>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => setSelectedMechanic(mechanic)}
                          >
                            View
                          </Button>
                          {canManageMechanics() && (
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              className="ms-1"
                              onClick={() => openUpdateModal(mechanic, 'salary')}
                            >
                              Update
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                </div>
              </div>

              {/* Mobile Card View */}
              <div className="d-lg-none">
                <div className="row g-3">
                  {mechanics.map((mechanic) => (
                    <div key={mechanic._id} className="col-12">
                      <div className="mechanic-card-mobile">
                        <div className="mechanic-card-header">
                          <div className="mechanic-id-section">
                            <span className="mechanic-id">#{mechanic.employeeId}</span>
                            {getStatusBadge(mechanic.isActive)}
                          </div>
                          <div className="mechanic-rating-section">
                            <i className="bi bi-star-fill text-warning"></i>
                            <span className="rating-text">{mechanic.rating || 'N/A'}/5</span>
                          </div>
                        </div>
                        
                        <div className="mechanic-card-body">
                          <div className="mechanic-info-row">
                            <div className="mechanic-info-item">
                              <i className="bi bi-person-circle text-primary"></i>
                              <span className="mechanic-info-label">Name:</span>
                              <span className="mechanic-info-value">{mechanic.username}</span>
                            </div>
                          </div>
                          
                          <div className="mechanic-info-row">
                            <div className="mechanic-info-item">
                              <i className="bi bi-envelope text-info"></i>
                              <span className="mechanic-info-label">Email:</span>
                              <span className="mechanic-info-value">{mechanic.email}</span>
                            </div>
                          </div>
                          
                          <div className="mechanic-info-row">
                            <div className="mechanic-info-item">
                              <i className="bi bi-telephone text-success"></i>
                              <span className="mechanic-info-label">Phone:</span>
                              <span className="mechanic-info-value">{mechanic.phone}</span>
                            </div>
                            <div className="mechanic-info-item">
                              <i className="bi bi-tools text-warning"></i>
                              <span className="mechanic-info-label">Specialization:</span>
                              <span className="mechanic-info-value">{mechanic.specialization || 'N/A'}</span>
                            </div>
                          </div>
                          
                          <div className="mechanic-info-row">
                            <div className="mechanic-info-item">
                              <i className="bi bi-currency-rupee text-success"></i>
                              <span className="mechanic-info-label">Salary:</span>
                              <span className="mechanic-info-value">₹{mechanic.salary}</span>
                            </div>
                            <div className="mechanic-info-item">
                              <i className="bi bi-check-circle text-primary"></i>
                              <span className="mechanic-info-label">Jobs:</span>
                              <span className="mechanic-info-value">{mechanic.totalJobsCompleted}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="mechanic-card-footer">
                          <div className="mechanic-actions">
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => setSelectedMechanic(mechanic)}
                              className="action-btn"
                            >
                              <i className="bi bi-eye"></i>
                            </Button>
                            
                            {canManageMechanics() && (
                              <Button
                                variant="outline-secondary"
                                size="sm"
                                onClick={() => openUpdateModal(mechanic, 'salary')}
                                className="action-btn"
                              >
                                <i className="bi bi-pencil"></i>
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Add Mechanic Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Mechanic</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData);
            handleCreateMechanic(data);
          }}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Username</Form.Label>
                  <Form.Control name="username" required />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Employee ID</Form.Label>
                  <Form.Control name="employeeId" required />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control name="email" type="email" required />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Phone</Form.Label>
                  <Form.Control name="phone" required />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Password</Form.Label>
                  <div className="position-relative">
                    <Form.Control 
                      name="password" 
                      type={showPassword ? "text" : "password"} 
                      required 
                      className="pe-5"
                    />
                    <Button
                      type="button"
                      variant="link"
                      className="position-absolute top-50 end-0 translate-middle-y p-0 me-2"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ border: 'none', background: 'none' }}
                    >
                      <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} text-muted`}></i>
                    </Button>
                  </div>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Salary</Form.Label>
                  <Form.Control name="salary" type="number" required />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Specialization</Form.Label>
              <Form.Control name="specialization" />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Address</Form.Label>
              <Form.Control name="address" as="textarea" rows={2} />
            </Form.Group>
            <Button type="submit" variant="primary">Create Mechanic</Button>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Mechanic Details Modal */}
      <Modal show={selectedMechanic !== null} onHide={() => setSelectedMechanic(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Mechanic Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedMechanic && (
            <Row>
              <Col md={6}>
                <h6>Personal Information</h6>
                <p><strong>Name:</strong> {selectedMechanic.username}</p>
                <p><strong>Employee ID:</strong> {selectedMechanic.employeeId}</p>
                <p><strong>Email:</strong> {selectedMechanic.email}</p>
                <p><strong>Phone:</strong> {selectedMechanic.phone}</p>
                <p><strong>Address:</strong> {selectedMechanic.address || 'N/A'}</p>
              </Col>
              <Col md={6}>
                <h6>Work Information</h6>
                <p><strong>Specialization:</strong> {selectedMechanic.specialization || 'N/A'}</p>
                <p><strong>Salary:</strong> ₹{selectedMechanic.salary}</p>
                <p><strong>Jobs Completed:</strong> {selectedMechanic.totalJobsCompleted}</p>
                <p><strong>Rating:</strong> {selectedMechanic.rating}/5</p>
                <p><strong>Joining Date:</strong> {new Date(selectedMechanic.joiningDate).toLocaleDateString()}</p>
                <p><strong>Status:</strong> {getStatusBadge(selectedMechanic.isActive)}</p>
              </Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setSelectedMechanic(null)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Update Modal (Salary/Password) */}
      <Modal show={showUpdateModal} onHide={() => {
        setShowUpdateModal(false);
        setMechanicToUpdate(null);
        setNewSalary('');
        setNewPassword('');
        setUpdateType('');
      }}>
        <Modal.Header closeButton>
          <Modal.Title>
            {updateType === 'salary' ? 'Update Salary' : 'Update Password'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="d-flex justify-content-end mb-3">
            <div className="btn-group" role="group" aria-label="Update Type Toggle">
              <Button 
                variant={updateType === 'salary' ? 'primary' : 'outline-primary'} 
                size="sm"
                onClick={() => setUpdateType('salary')}
              >
                Salary
              </Button>
              <Button 
                variant={updateType === 'password' ? 'primary' : 'outline-primary'} 
                size="sm"
                onClick={() => setUpdateType('password')}
              >
                Password
              </Button>
            </div>
          </div>
          {mechanicToUpdate && (
            <div className="mb-3">
              <h6>Mechanic Details:</h6>
              <p><strong>Name:</strong> {mechanicToUpdate.username}</p>
              <p><strong>Employee ID:</strong> {mechanicToUpdate.employeeId}</p>
              <p><strong>Email:</strong> {mechanicToUpdate.email}</p>
              {updateType === 'salary' && (
                <p><strong>Current Salary:</strong> ₹{mechanicToUpdate.salary}</p>
              )}
            </div>
          )}
          <Form onSubmit={handleUpdateSubmit}>
            {updateType === 'salary' ? (
              <Form.Group className="mb-3">
                <Form.Label>New Salary *</Form.Label>
                <Form.Control
                  type="number"
                  value={newSalary}
                  onChange={(e) => setNewSalary(e.target.value)}
                  placeholder="Enter new salary"
                  required
                  min="0"
                  step="0.01"
                />
              </Form.Group>
            ) : (
              <Form.Group className="mb-3">
                <Form.Label>New Password *</Form.Label>
                <div className="position-relative">
                  <Form.Control
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    required
                    minLength="6"
                    className="pe-5"
                  />
                  <Button
                    type="button"
                    variant="link"
                    className="position-absolute top-50 end-0 translate-middle-y p-0 me-2"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    style={{ border: 'none', background: 'none' }}
                  >
                    <i className={`bi ${showNewPassword ? 'bi-eye-slash' : 'bi-eye'} text-muted`}></i>
                  </Button>
                </div>
                <Form.Text className="text-muted">
                  Password must be at least 6 characters long
                </Form.Text>
              </Form.Group>
            )}
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => {
                setShowUpdateModal(false);
                setMechanicToUpdate(null);
                setNewSalary('');
                setNewPassword('');
                setUpdateType('');
              }}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                {updateType === 'salary' ? 'Update Salary' : 'Update Password'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Mechanics;
