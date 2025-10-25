import React from 'react';
import { Table, Button, Badge } from 'react-bootstrap';
import CustomDropdown from './CustomDropdown';
import { toast } from 'react-toastify';
import { generateJobCardPDF, previewJobCardPDF } from '../../services/pdfService';

const JobTable = ({ 
  displayJobs, 
  userRole, 
  getPriorityIndicator, 
  getStatusBadge, 
  canViewClientDetails, 
  mechanics, 
  handleStatusChange, 
  handleAssignJob, 
  handleEditJob, 
  setSelectedJob, 
  setJobToAssign, 
  setShowEditModal, 
  setJobToDelete, 
  setShowConfirmModal 
}) => {
  
  const handleDownloadPDF = async (job) => {
    try {
      await generateJobCardPDF(job);
      toast.success('Job card PDF downloaded successfully!');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('Failed to download PDF');
    }
  };

  const handleViewPDF = async (job) => {
    try {
      await previewJobCardPDF(job);
      toast.success('Job card PDF opened in new tab!');
    } catch (error) {
      console.error('Error viewing PDF:', error);
      toast.error('Failed to open PDF');
    }
  };
  return (
    <div className="table-responsive" style={{ overflowX: 'auto', minWidth: '100%' }}>
      <Table striped hover style={{ minWidth: '1000px', whiteSpace: 'nowrap' }}>
        <thead>
          <tr>
            <th>Job ID</th>
            <th>Client</th>
            <th>Vehicle</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Assigned To</th>
            {userRole !== 'mechanic' && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {displayJobs.length === 0 ? (
            <tr>
              <td colSpan={7} className="text-center py-4">
                <div className="text-muted">
                  <i className="bi bi-inbox" style={{ fontSize: '2rem' }}></i>
                  <p className="mt-2 mb-0">No jobs found</p>
                  <small>Click "Add New Job" to create your first job</small>
                </div>
              </td>
            </tr>
          ) : (
            displayJobs.map((job) => (
              <tr key={job._id}>
                <td>{job._id.slice(-6)}</td>
                <td>{job.clientName}</td>
                <td>{job.vehicleMake} {job.vehicleModel} ({job.licensePlate})</td>
                <td>{getPriorityIndicator(job.priority)}</td>
                <td>{getStatusBadge(job.status)}</td>
                <td>{job.assignedMechanic?.username || job.assignedTo || 'Unassigned'}</td>
                {userRole !== 'mechanic' && (
                <td>
                  <div className="d-flex flex-wrap gap-1">
                    {/* PDF Download Button - Hidden for mechanics */}
                    {userRole !== 'mechanic' && (
                      <Button
                        variant="outline-success"
                        size="sm"
                        onClick={() => handleDownloadPDF(job)}
                        title="Download Job Card PDF"
                      >
                        <i className="bi bi-download"></i>
                      </Button>
                    )}
                    
                    {/* PDF View Button - Hidden for mechanics */}
                    {userRole !== 'mechanic' && (
                      <Button
                        variant="outline-info"
                        size="sm"
                        onClick={() => handleViewPDF(job)}
                        title="View Job Card PDF"
                      >
                        <i className="bi bi-file-earmark-pdf"></i>
                      </Button>
                    )}
                    
                    {/* View Details Button - Hidden for mechanics */}
                    {userRole !== 'mechanic' && (
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => {
                          setSelectedJob(job);
                          setJobToAssign(null);
                          setShowEditModal(false);
                        }}
                        title="View Job Details"
                      >
                        <i className="bi bi-eye"></i>
                      </Button>
                    )}
                    
                    {/* Edit Button - Only for Admin/Superadmin */}
                    {canViewClientDetails() && (
                      <Button
                        variant="outline-warning"
                        size="sm"
                        onClick={() => handleEditJob(job)}
                        title="Edit Job"
                      >
                        <i className="bi bi-pencil"></i>
                      </Button>
                    )}
                    
                    {/* Status Change Dropdown - Only for Admin/Superadmin */}
                    {canViewClientDetails() && job.status !== 'Completed' && job.assignedMechanic && (
                        <CustomDropdown
                          title={job.status}
                          variant="outline-secondary"
                          size="sm"
                          align="end"
                        >
                          {['Pending','Assigned','In Progress','Completed','Cancelled'].map((s) => (
                            <div
                              key={s}
                              style={{
                                padding: '10px 16px',
                                cursor: 'pointer',
                                backgroundColor: s === job.status ? '#e9ecef' : 'transparent',
                                fontWeight: s === job.status ? 'bold' : 'normal'
                              }}
                              onClick={() => handleStatusChange(job._id, s)}
                              onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                              onMouseLeave={(e) => e.target.style.backgroundColor = s === job.status ? '#e9ecef' : 'transparent'}
                            >
                              {s}
                            </div>
                          ))}
                        </CustomDropdown>
                      )}
                      {canViewClientDetails() && job.status !== 'Completed' && !job.assignedMechanic && (
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => toast.warning('Please assign job to a mechanic first before updating status')}
                          title="Assign job first to update status"
                        >
                          <i className="bi bi-exclamation-triangle"></i>
                        </Button>
                      )}
                      {canViewClientDetails() && job.status === 'Pending' && (
                        <CustomDropdown
                          title="Assign"
                          variant="outline-info"
                          size="sm"
                          align="end"
                        >
                          {mechanics.map((m) => (
                            <div
                              key={m._id}
                              style={{
                                padding: '10px 16px',
                                cursor: 'pointer',
                                backgroundColor: 'transparent'
                              }}
                              onClick={() => handleAssignJob(job._id, m._id)}
                              onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                              onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                            >
                              {m.username}
                            </div>
                          ))}
                          <div
                            style={{
                              padding: '10px 16px',
                              cursor: 'pointer',
                              backgroundColor: 'transparent',
                              borderTop: '1px solid #dee2e6'
                            }}
                            onClick={() => handleAssignJob(job._id, 'others')}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                          >
                            Others
                          </div>
                        </CustomDropdown>
                      )}
                      {canViewClientDetails() && (
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => {
                            setJobToDelete(job._id);
                            setShowConfirmModal(true);
                          }}
                        >
                          <i className="bi bi-trash"></i>
                        </Button>
                      )}
                    
                    {/* Mechanic Actions - Only for assigned mechanics */}
                    {userRole === 'mechanic' && job.assignedMechanic?._id === localStorage.getItem('userId') && (
                      <>
                        {job.status === 'Assigned' && (
                          <Button
                            variant="outline-success"
                            size="sm"
                            onClick={() => handleStatusChange(job._id, 'In Progress')}
                            title="Start Job"
                          >
                            <i className="bi bi-play"></i>
                          </Button>
                        )}
                        {job.status === 'In Progress' && (
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => handleStatusChange(job._id, 'Completed')}
                            title="Complete Job"
                          >
                            <i className="bi bi-check"></i>
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </Table>
    </div>
  );
};

export default JobTable;
