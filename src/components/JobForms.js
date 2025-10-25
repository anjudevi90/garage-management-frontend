import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import axios from 'axios';
import { toast } from 'react-toastify';
import AddJobModal from './JobForms/AddJobModal';
import EditJobModal from './JobForms/EditJobModal';
import ViewJobModal from './JobForms/ViewJobModal';
import ConfirmDeleteModal from './JobForms/ConfirmDeleteModal';
import AssignJobModal from './JobForms/AssignJobModal';
import JobFilters from './JobForms/JobFilters';
import JobTable from './JobForms/JobTable';
import JobCards from './JobForms/JobCards';
import Pagination from './JobForms/Pagination';
import { vehicleData, initialFormData } from './JobForms/constants';
import { handleExcelExport, handleEmailExport } from './JobForms/JobExports';

const JobForms = () => {
  // State Management
  const [jobs, setJobs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobToAssign, setJobToAssign] = useState(null);
  const [jobToEdit, setJobToEdit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState('');
  const [mechanics, setMechanics] = useState([]);
  const [exportLoading, setExportLoading] = useState(false);
  
  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  
  // Pagination States
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    hasNext: false,
    hasPrev: false,
    limit: 10
  });

  const [formData, setFormData] = useState(initialFormData);

  // Optimized fetchJobs with useCallback
  const fetchJobs = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const headers = { Authorization: `Bearer ${token}` };
      
      // Build query parameters
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter) params.append('status', statusFilter);
      if (priorityFilter) params.append('priority', priorityFilter);
      params.append('page', pagination.currentPage.toString());
      params.append('limit', pagination.limit.toString());
      
      const queryString = params.toString();
      const jobsUrl = `${process.env.REACT_APP_API_BASE_URL || '/api'}/jobs?${queryString}`;
      
      // Fetch jobs and mechanics only
      const [jobsRes, mechanicsRes] = await Promise.all([
        axios.get(jobsUrl, { headers }),
        axios.get(`${process.env.REACT_APP_API_BASE_URL || '/api'}/mechanics`, { headers })
      ]);
      
      setJobs(jobsRes.data.data);
      setPagination(jobsRes.data.pagination);
      setMechanics(mechanicsRes.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      toast.error('Failed to fetch jobs');
      setJobs([]);
      setMechanics([]);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, statusFilter, priorityFilter, pagination.currentPage, pagination.limit]);

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      await fetchJobs();
      const token = localStorage.getItem('token');
      if (token) {
        try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUserRole(payload.role);
        } catch (error) {
          console.error('Error parsing token:', error);
        }
      }
    };
    
    initializeData();
  }, [fetchJobs]);

  // Re-fetch jobs when pagination changes
    useEffect(() => {
    if (pagination.currentPage > 1) {
      fetchJobs();
    }
  }, [pagination.currentPage, fetchJobs]);

  // Event Handlers
  const openAddJobModal = useCallback(() => {
    setFormData(initialFormData);
    setShowModal(true);
  }, []);

  const closeAddJobModal = useCallback(() => {
    setShowModal(false);
    setFormData(initialFormData);
  }, []);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    
    if (name === 'vehicleType') {
      setFormData(prev => ({
        ...prev,
        vehicleType: value,
        vehicleTypeOther: '',
        vehicleMake: '',
        vehicleMakeOther: '',
        vehicleModel: ''
      }));
    } else if (name === 'vehicleMake') {
      setFormData(prev => ({
        ...prev,
        vehicleMake: value,
        vehicleMakeOther: '',
        vehicleModel: ''
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const payload = { ...formData };
      
      // Normalize "Others" selections
      if (payload.vehicleType === 'Others' && payload.vehicleTypeOther) {
        payload.vehicleType = payload.vehicleTypeOther;
      }
      if (payload.vehicleMake === 'Others' && payload.vehicleMakeOther) {
        payload.vehicleMake = payload.vehicleMakeOther;
      }
      if (payload.vehicleModel === 'Others' && payload.vehicleModelOther) {
        payload.vehicleModel = payload.vehicleModelOther;
      }
      
      // Remove other fields
      delete payload.vehicleTypeOther;
      delete payload.vehicleMakeOther;
      delete payload.vehicleModelOther;

      await axios.post('/api/jobs', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Job created successfully');
      closeAddJobModal();
      fetchJobs();
    } catch (error) {
      console.error('Error creating job:', error);
      toast.error('Failed to create job');
    }
  }, [formData, closeAddJobModal, fetchJobs]);

  const handleAssignJob = useCallback(async (jobId, mechanicId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`/api/jobs/${jobId}/assign`, 
        { assignedMechanic: mechanicId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Job assigned successfully');
      setShowAssignModal(false);
      setJobToAssign(null);
      fetchJobs();
    } catch (error) {
      console.error('Error assigning job:', error);
      toast.error('Failed to assign job');
    }
  }, [fetchJobs]);

  const handleStatusChange = useCallback(async (jobId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`/api/jobs/${jobId}/status`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Status updated successfully');
      fetchJobs();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  }, [fetchJobs]);

  const confirmDeleteJob = useCallback(async () => {
    if (!jobToDelete) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/jobs/${jobToDelete}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Job deleted successfully');
      setShowConfirmModal(false);
      setJobToDelete(null);
      fetchJobs();
    } catch (error) {
      console.error('Error deleting job:', error);
      toast.error('Failed to delete job');
    }
  }, [jobToDelete, fetchJobs]);

  const handleEditJob = useCallback((job) => {
    setFormData({
      clientName: job.clientName || '',
      clientPhone: job.clientPhone || '',
      clientAddress: job.clientAddress || '',
      vehicleType: job.vehicleType || '',
      vehicleTypeOther: '',
      vehicleMake: job.vehicleMake || '',
      vehicleMakeOther: '',
      vehicleModel: job.vehicleModel || '',
      vehicleModelOther: '',
      vehicleYear: job.vehicleYear || '',
      licensePlate: job.licensePlate || '',
      jobDescription: job.jobDescription || '',
      priority: job.priority || 'Medium',
      generalService: job.generalService || {
        washing: {
          selected: false,
          type: ''
        },
        twoWheelerServices: {
          forkRepair: false,
          welding: false,
          showCupRepair: false,
          tyreChange: {
            selected: false,
            type: ''
          },
          batteryChange: {
            selected: false,
            company: ''
          },
          nutBolt: false,
          customParts: []
        },
        engineService: {
          halfEngine: false,
          fullEngine: false,
          engineOil: {
            selected: false,
            brand: ''
          }
        }
      }
    });
    setJobToEdit(job);
    setShowEditModal(true);
    setSelectedJob(null);
    setJobToAssign(null);
    setShowConfirmModal(false);
  }, []);

  const handleUpdateJob = useCallback(async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const payload = { ...formData };
      
      // Normalize "Others" selections
      if (payload.vehicleType === 'Others' && payload.vehicleTypeOther) {
        payload.vehicleType = payload.vehicleTypeOther;
      }
      if (payload.vehicleMake === 'Others' && payload.vehicleMakeOther) {
        payload.vehicleMake = payload.vehicleMakeOther;
      }
      if (payload.vehicleModel === 'Others' && payload.vehicleModelOther) {
        payload.vehicleModel = payload.vehicleModelOther;
      }
      
      // Remove other fields
      delete payload.vehicleTypeOther;
      delete payload.vehicleMakeOther;
      delete payload.vehicleModelOther;

      await axios.put(`/api/jobs/${jobToEdit._id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Job updated successfully');
      setShowEditModal(false);
      setJobToEdit(null);
      fetchJobs();
      
    } catch (error) {
      console.error('Error updating job:', error);
      toast.error('Failed to update job');
    }
  }, [formData, jobToEdit, fetchJobs]);

  // Utility Functions
  const getPriorityIndicator = useCallback((priority) => {
    if (priority === 'Urgent') {
      return (
        <span className="priority-indicator urgent-priority" style={{ color: '#dc3545', fontWeight: 'bold' }}>
          <i className="bi bi-exclamation-triangle-fill me-1"></i>
          {priority}
        </span>
      );
    } else if (priority === 'Medium') {
      return (
        <span className="priority-indicator medium-priority" style={{ color: '#28a745', fontWeight: 'bold' }}>
          <i className="bi bi-circle-fill me-1"></i>
          {priority}
        </span>
      );
    } else if (priority === 'Low') {
      return (
        <span className="priority-indicator low-priority" style={{ color: '#0d6efd', fontWeight: 'bold' }}>
          <i className="bi bi-circle-fill me-1"></i>
          {priority}
        </span>
      );
    }
    return <span className="priority-indicator">{priority}</span>;
  }, []);

  const getStatusBadge = useCallback((status) => {
    const variants = {
      'Pending': 'warning',
      'Assigned': 'info',
      'In Progress': 'primary',
      'Completed': 'success',
      'Cancelled': 'danger'
    };
    return <Badge bg={variants[status]}>{status}</Badge>;
  }, []);

  const canViewClientDetails = useCallback(() => {
    return userRole === 'superadmin' || userRole === 'admin';
  }, [userRole]);

  // Memoized display jobs
  const displayJobs = useMemo(() => {
    return jobs.length > 0 ? jobs : [];
  }, [jobs]);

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
    <Container fluid className="mt-3 mt-md-4 px-2 px-md-3">
      <Row>
        <Col>
          <Card>
            <Card.Header className="p-0">
              {/* Mobile Header */}
              <div className="d-lg-none">
                <div className="card-header-mobile">
                  <h4 className="mb-0 text-white">Job Forms</h4>
                </div>
                {(userRole === 'superadmin' || userRole === 'admin') && (
                  <div className="card-actions-mobile">
                    <Button 
                      variant="success" 
                      onClick={() => handleExcelExport(null, setExportLoading)} 
                      size="sm" 
                      className="mobile-action-btn"
                      disabled={exportLoading}
                    >
                      <i className="bi bi-file-earmark-excel me-1"></i>
                      {exportLoading ? 'Exporting...' : 'Export Today'}
                    </Button>
                    <Button 
                      variant="info" 
                      onClick={() => handleEmailExport(null, setExportLoading)} 
                      size="sm" 
                      className="mobile-action-btn"
                      disabled={exportLoading}
                    >
                      <i className="bi bi-envelope me-1"></i>
                      {exportLoading ? 'Sending...' : 'Email Report'}
                    </Button>
                    <Button variant="primary" onClick={openAddJobModal} size="sm" className="mobile-action-btn">
                      <i className="bi bi-plus-circle me-1"></i>
                      Add New Job
                    </Button>
                  </div>
                )}
              </div>
              
              {/* Desktop Header */}
              <div className="d-none d-lg-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-2 p-3">
              <h4 className="mb-0 fs-5 fs-md-4">Job Forms</h4>
              {(userRole === 'superadmin' || userRole === 'admin') && (
                <div className="d-flex gap-2 flex-wrap">
                    <Button 
                      variant="success" 
                      onClick={() => handleExcelExport(null, setExportLoading)} 
                      size="sm" 
                      className="d-flex align-items-center"
                      disabled={exportLoading}
                    >
                    <i className="bi bi-file-earmark-excel me-1"></i>
                      <span className="d-none d-sm-inline">{exportLoading ? 'Exporting...' : 'Export Today'}</span>
                      <span className="d-inline d-sm-none">{exportLoading ? 'Exporting...' : 'Export'}</span>
                  </Button>
                    <Button 
                      variant="info" 
                      onClick={() => handleEmailExport(null, setExportLoading)} 
                      size="sm" 
                      className="d-flex align-items-center"
                      disabled={exportLoading}
                    >
                    <i className="bi bi-envelope me-1"></i>
                      <span className="d-none d-sm-inline">{exportLoading ? 'Sending...' : 'Email Report'}</span>
                      <span className="d-inline d-sm-none">{exportLoading ? 'Sending...' : 'Email'}</span>
                  </Button>
                  <Button variant="primary" onClick={openAddJobModal} size="sm" className="w-auto d-flex align-items-center">
                    <i className="bi bi-plus-circle me-1"></i>
                    <span className="d-none d-sm-inline">Add New Job</span>
                    <span className="d-inline d-sm-none">Add Job</span>
                  </Button>
                </div>
              )}
              </div>
            </Card.Header>
            <Card.Body>
              {/* Search and Filter Section */}
              <JobFilters
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                priorityFilter={priorityFilter}
                setPriorityFilter={setPriorityFilter}
              />

              {/* Desktop Table View */}
              <div className="d-none d-lg-block">
                <JobTable
                  displayJobs={displayJobs}
                  userRole={userRole}
                  getPriorityIndicator={getPriorityIndicator}
                  getStatusBadge={getStatusBadge}
                  canViewClientDetails={canViewClientDetails}
                  mechanics={mechanics}
                  handleStatusChange={handleStatusChange}
                  handleAssignJob={handleAssignJob}
                  handleEditJob={handleEditJob}
                  setSelectedJob={setSelectedJob}
                  setJobToAssign={setJobToAssign}
                  setShowEditModal={setShowEditModal}
                  setJobToDelete={setJobToDelete}
                  setShowConfirmModal={setShowConfirmModal}
                />
                
                {/* Pagination */}
                <Pagination
                  pagination={pagination}
                  setPagination={setPagination}
                />
              </div>

              {/* Mobile Card View */}
              <div className="d-lg-none">
                <JobCards
                  displayJobs={displayJobs}
                  userRole={userRole}
                  getPriorityIndicator={getPriorityIndicator}
                  getStatusBadge={getStatusBadge}
                  canViewClientDetails={canViewClientDetails}
                  mechanics={mechanics}
                  handleStatusChange={handleStatusChange}
                  handleAssignJob={handleAssignJob}
                  handleEditJob={handleEditJob}
                  setSelectedJob={setSelectedJob}
                  setJobToAssign={setJobToAssign}
                  setShowEditModal={setShowEditModal}
                  setJobToDelete={setJobToDelete}
                  setShowConfirmModal={setShowConfirmModal}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Add Job Modal */}
      <AddJobModal
        show={showModal}
        onHide={closeAddJobModal}
        formData={formData}
        setFormData={setFormData}
        handleInputChange={handleInputChange}
        handleSubmit={handleSubmit}
        vehicleData={vehicleData}
      />

      {/* Job Details Modal */}
      <ViewJobModal
        show={selectedJob !== null}
        onHide={() => setSelectedJob(null)}
        selectedJob={selectedJob}
        getStatusBadge={getStatusBadge}
        canViewClientDetails={canViewClientDetails}
      />

      {/* Edit Job Modal */}
      <EditJobModal
        show={showEditModal}
        onHide={() => {
                setShowEditModal(false);
                setJobToEdit(null);
        }}
        jobToEdit={jobToEdit}
        formData={formData}
        setFormData={setFormData}
        handleInputChange={handleInputChange}
        handleUpdateJob={handleUpdateJob}
        vehicleData={vehicleData}
      />

      {/* Assign Job Modal */}
      <AssignJobModal
        show={showAssignModal}
        onHide={() => {
            setShowAssignModal(false);
            setJobToAssign(null);
        }}
        jobToAssign={jobToAssign}
        mechanics={mechanics}
        handleAssignJob={handleAssignJob}
      />

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        show={showConfirmModal} 
        onHide={() => {
          setShowConfirmModal(false);
          setJobToDelete(null);
        }}
        jobToDelete={jobToDelete}
        confirmDeleteJob={confirmDeleteJob}
      />
    </Container>
  );

};




export default JobForms;