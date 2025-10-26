import React, { useState, useEffect } from 'react';
import { Alert, Button, Modal } from 'react-bootstrap';
import apiClient from '../api/axios';
import { toast } from 'react-toastify';

const DailyReminder = ({ userRole }) => {
  const [showReminder, setShowReminder] = useState(false);
  const [reminderData, setReminderData] = useState(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');

  // Check for daily reminder
  const checkDailyReminder = async () => {
    try {
      const token = localStorage.getItem('token');
      const today = new Date().toISOString().split('T')[0];
      
      const response = await apiClient.get(`/api/jobs/export/check/${today}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.hasJobs) {
        // Check if reminder was already shown today
        const lastReminderDate = localStorage.getItem('lastReminderDate');
        const currentHour = new Date().getHours();
        
        // Show reminder after 6 PM if not shown today
        if (currentHour >= 18 && lastReminderDate !== today) {
          setReminderData(response.data);
          setShowReminder(true);
          localStorage.setItem('lastReminderDate', today);
        }
      }
    } catch (error) {
      console.error('Reminder check error:', error);
    }
  };

  // Handle Excel export
  const handleExcelExport = async (date = null) => {
    try {
      const token = localStorage.getItem('token');
      const exportDate = date || new Date().toISOString().split('T')[0];
      
      const response = await apiClient.get(`/api/jobs/export/daily?date=${exportDate}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Daily_Jobs_${exportDate}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success(`Daily jobs exported successfully for ${exportDate}`);
      setShowReminder(false);
      setShowExportModal(false);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export daily jobs');
    }
  };

  // Check reminder on component mount and every hour
  useEffect(() => {
    if (userRole === 'superadmin' || userRole === 'admin') {
      checkDailyReminder();
      
      // Check every hour
      const interval = setInterval(checkDailyReminder, 60 * 60 * 1000);
      
      return () => clearInterval(interval);
    }
  }, [userRole]);

  // Don't show reminder for non-admin users
  if (userRole !== 'superadmin' && userRole !== 'admin') {
    return null;
  }

  return (
    <>
      {/* Daily Reminder Alert */}
      {showReminder && reminderData && (
        <Alert variant="warning" className="position-fixed" style={{ top: '80px', right: '20px', zIndex: 1050, minWidth: '300px' }}>
          <Alert.Heading className="h6">
            <i className="bi bi-clock-history me-2"></i>
            Daily Export Reminder
          </Alert.Heading>
          <p className="mb-2">
            You have <strong>{reminderData.jobCount}</strong> job(s) for today ({reminderData.date}) that haven't been exported to Excel yet.
          </p>
          <hr />
          <div className="d-flex gap-2">
            <Button variant="success" size="sm" onClick={() => handleExcelExport()}>
              <i className="bi bi-file-earmark-excel me-1"></i>
              Export Now
            </Button>
            <Button variant="outline-secondary" size="sm" onClick={() => setShowReminder(false)}>
              <i className="bi bi-x-circle me-1"></i>
              Dismiss
            </Button>
            <Button variant="outline-primary" size="sm" onClick={() => setShowExportModal(true)}>
              <i className="bi bi-calendar3 me-1"></i>
              Select Date
            </Button>
          </div>
        </Alert>
      )}

      {/* Export Modal for Date Selection */}
      <Modal show={showExportModal} onHide={() => setShowExportModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-file-earmark-excel me-2"></i>
            Export Daily Jobs
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <label className="form-label">Select Date to Export:</label>
            <input
              type="date"
              className="form-control"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div className="text-muted small">
            <i className="bi bi-info-circle me-1"></i>
            Select a date to export all job cards created on that day.
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowExportModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="success" 
            onClick={() => handleExcelExport(selectedDate)}
            disabled={!selectedDate}
          >
            <i className="bi bi-file-earmark-excel me-1"></i>
            Export Jobs
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default DailyReminder;
