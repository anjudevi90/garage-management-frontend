import React from 'react';
import { Button } from 'react-bootstrap';
import CustomDropdown from './CustomDropdown';
import { toast } from 'react-toastify';
import { generateJobCardPDF, previewJobCardPDF } from '../../services/pdfService';

const JobCards = ({ 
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
    <div className="row g-3">
      {displayJobs.length === 0 ? (
        <div className="col-12">
          <div className="text-center py-5">
            <div className="text-muted">
              <i className="bi bi-inbox" style={{ fontSize: '3rem' }}></i>
              <h5 className="mt-3 mb-2">No jobs found</h5>
              <p className="mb-0">Click "Add New Job" to create your first job</p>
            </div>
          </div>
        </div>
      ) : (
        displayJobs.map((job) => (
          <div key={job._id} className="col-12">
            <div className="job-card-mobile">
              <div className="job-card-header">
                <div className="job-id-section">
                  <span className="job-id">#{job._id.slice(-6)}</span>
                  {getPriorityIndicator(job.priority)}
                </div>
                <div className="job-status-section">
                  {getStatusBadge(job.status)}
                </div>
              </div>
              
              <div className="job-card-body">
                <div className="job-info-row">
                  <div className="job-info-item">
                    <i className="bi bi-person-circle text-primary"></i>
                    <span className="job-info-label">Client:</span>
                    <span className="job-info-value">{job.clientName}</span>
                  </div>
                </div>
                
                <div className="job-info-row">
                  <div className="job-info-item">
                    <i className="bi bi-car-front text-success"></i>
                    <span className="job-info-label">Vehicle:</span>
                    <span className="job-info-value">{job.vehicleMake} {job.vehicleModel}</span>
                  </div>
                </div>
                
                <div className="job-info-row">
                  <div className="job-info-item">
                    <i className="bi bi-person-badge text-info"></i>
                    <span className="job-info-label">Assigned:</span>
                    <span className="job-info-value">{job.assignedMechanic?.username || job.assignedTo || 'Unassigned'}</span>
                  </div>
                </div>
                
                <div className="job-info-row">
                  <div className="job-info-item">
                    <i className="bi bi-geo-alt text-secondary"></i>
                    <span className="job-info-label">Plate:</span>
                    <span className="job-info-value">{job.licensePlate}</span>
                  </div>
                </div>
              </div>
              
              <div className="job-card-footer">
                <div className="job-actions">
                  {/* PDF Download Button - Hidden for mechanics on mobile only */}
                  {userRole !== 'mechanic' && (
                    <Button
                      variant="outline-success"
                      size="sm"
                      onClick={() => handleDownloadPDF(job)}
                      className="action-btn"
                      title="Download Job Card PDF"
                    >
                      <i className="bi bi-download"></i>
                    </Button>
                  )}
                  
                  {/* PDF View Button - Hidden for mechanics on mobile only */}
                  {userRole !== 'mechanic' && (
                    <Button
                      variant="outline-info"
                      size="sm"
                      onClick={() => handleViewPDF(job)}
                      className="action-btn"
                      title="View Job Card PDF"
                    >
                      <i className="bi bi-file-earmark-pdf"></i>
                    </Button>
                  )}
                  
                  {/* View Details Button - Hidden for mechanics on mobile only */}
                  {userRole !== 'mechanic' && (
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => {
                        setSelectedJob(job);
                        setJobToAssign(null);
                        setShowEditModal(false);
                      }}
                      className="action-btn"
                      title="View Job Details"
                    >
                      <i className="bi bi-eye"></i>
                    </Button>
                  )}
                  
                  {canViewClientDetails() && (
                    <Button
                      variant="outline-warning"
                      size="sm"
                      onClick={() => handleEditJob(job)}
                      className="action-btn"
                    >
                      <i className="bi bi-pencil"></i>
                    </Button>
                  )}
                  
                  {canViewClientDetails() && job.status !== 'Completed' && job.assignedMechanic && (
                    <CustomDropdown
                      title={job.status}
                      variant="outline-secondary"
                      size="sm"
                      align="end"
                      className="action-btn"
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
                  
                  {canViewClientDetails() && job.status === 'Pending' && (
                    <CustomDropdown
                      title="Assign"
                      variant="outline-info"
                      size="sm"
                      align="end"
                      className="action-btn"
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
                      className="action-btn"
                    >
                      <i className="bi bi-trash"></i>
                    </Button>
                  )}
                  
                  {userRole === 'mechanic' && job.assignedMechanic?._id === localStorage.getItem('userId') && (
                    <>
                      {job.status === 'Assigned' && (
                        <Button
                          variant="outline-success"
                          size="sm"
                          onClick={() => handleStatusChange(job._id, 'In Progress')}
                          className="action-btn"
                        >
                          Start
                        </Button>
                      )}
                      {job.status === 'In Progress' && (
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleStatusChange(job._id, 'Completed')}
                          className="action-btn"
                        >
                          Complete
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default JobCards;
