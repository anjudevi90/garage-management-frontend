import apiClient from '../../api/axios';
import { toast } from 'react-toastify';

export const checkJobsForDate = async (date) => {
  try {
    const token = localStorage.getItem('token');
    const response = await apiClient.get(`/api/jobs/export/check/${date}?_t=${Date.now()}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    console.error('Check jobs error:', error);
    return { hasJobs: false, jobCount: 0 };
  }
};

export const handleExcelExport = async (date = null, setExportLoading) => {
  if (setExportLoading) setExportLoading(true);
  
  try {
    const token = localStorage.getItem('token');
    const exportDate = date || new Date().toISOString().split('T')[0];
    
    // Check if there are jobs for this date
    const checkResult = await checkJobsForDate(exportDate);
    
    if (!checkResult.hasJobs) {
      toast.warning(`No jobs found for ${exportDate}`);
      return;
    }
    
    toast.info(`Found ${checkResult.jobCount} jobs. Preparing export...`);
    
    const response = await apiClient.get(`/api/jobs/export/daily?date=${exportDate}&_t=${Date.now()}`, {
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
    
    toast.success(`Jobs exported successfully (${checkResult.jobCount} jobs)`);
  } catch (error) {
    console.error('Export error:', error);
    if (error.response?.status === 404) {
      toast.warning('No jobs found for this date');
    } else {
      toast.error('Failed to export jobs');
    }
  } finally {
    if (setExportLoading) setExportLoading(false);
  }
};

export const handleEmailExport = async (date = null, setExportLoading) => {
  if (setExportLoading) setExportLoading(true);
  
  try {
    const token = localStorage.getItem('token');
    const exportDate = date || new Date().toISOString().split('T')[0];
    
    // Check if there are jobs for this date
    const checkResult = await checkJobsForDate(exportDate);
    
    if (!checkResult.hasJobs) {
      toast.warning(`No jobs found for ${exportDate}`);
      return;
    }
    
    toast.info(`Sending email report for ${checkResult.jobCount} jobs...`);
    
    const response = await apiClient.post('/api/jobs/export/email', 
      { date: exportDate },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    if (response.data.success) {
      toast.success(`Email report sent successfully (${checkResult.jobCount} jobs)`);
    } else {
      toast.error(response.data.message || 'Failed to send email report');
    }
  } catch (error) {
    console.error('Email export error:', error);
    if (error.response?.status === 404) {
      toast.warning('No jobs found for this date');
    } else {
      toast.error('Failed to send email report');
    }
  } finally {
    if (setExportLoading) setExportLoading(false);
  }
};
