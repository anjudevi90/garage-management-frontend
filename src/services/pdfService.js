import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// Shop Information
const SHOP_INFO = {
  name: 'Kalyan Tyres',
  tagline: 'Premium Auto Service Center',
  address: 'Hira nagar square, Indore, MP',
  phone: '+91 9302234561',
  email: 'info@kalyantyres.com',
  timings: '10:00 AM - 8:00 PM',
  established: '2015'
};

export const generateJobCardPDF = async (jobData) => {
  try {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // Colors
    const primaryColor = [0, 123, 255]; // Blue
    const secondaryColor = [108, 117, 125]; // Gray
    const successColor = [40, 167, 69]; // Green
    
    let yPosition = 20;
    
    // Header Section - Shop Information
    doc.setFillColor(...primaryColor);
    doc.rect(0, 0, pageWidth, 35, 'F');
    
    // Shop Name
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text(SHOP_INFO.name, 20, 15);
    
    // Tagline
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(SHOP_INFO.tagline, 20, 22);
    
    // Contact Info
    doc.setFontSize(10);
    doc.text(`Phone: ${SHOP_INFO.phone}`, pageWidth - 80, 12);
    doc.text(`Email: ${SHOP_INFO.email}`, pageWidth - 80, 18);
    doc.text(`Timings: ${SHOP_INFO.timings}`, pageWidth - 80, 24);
    
    yPosition = 50;
    
    // Job Card Title
    doc.setTextColor(...primaryColor);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('JOB CARD', pageWidth / 2, yPosition, { align: 'center' });
    
    yPosition += 15;
    
    // Job ID and Date
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`Job ID: ${jobData._id.slice(-6).toUpperCase()}`, 20, yPosition);
    doc.text(`Date: ${new Date(jobData.createdAt || Date.now()).toLocaleDateString('en-GB')}`, pageWidth - 60, yPosition);
    
    yPosition += 20;
    
    // Client Information Section
    // Check if we need a new page
    if (yPosition > pageHeight - 50) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFillColor(240, 240, 240);
    doc.rect(15, yPosition - 5, pageWidth - 30, 8, 'F');
    doc.setTextColor(...primaryColor);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('CLIENT INFORMATION', 20, yPosition);
    
    yPosition += 15;
    
    // Client Details
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    
    const clientDetails = [
      `Name: ${jobData.clientName}`,
      `Phone: ${jobData.clientPhone}`,
      `Address: ${jobData.clientAddress}`
    ];
    
    clientDetails.forEach(detail => {
      doc.text(detail, 20, yPosition);
      yPosition += 6;
    });
    
    yPosition += 10;
    
    // Vehicle Information Section
    // Check if we need a new page
    if (yPosition > pageHeight - 50) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFillColor(240, 240, 240);
    doc.rect(15, yPosition - 5, pageWidth - 30, 8, 'F');
    doc.setTextColor(...primaryColor);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('VEHICLE INFORMATION', 20, yPosition);
    
    yPosition += 15;
    
    // Vehicle Details
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    
    const vehicleDetails = [
      `Type: ${jobData.vehicleType}`,
      `Brand: ${jobData.vehicleMake}`,
      `Model: ${jobData.vehicleModel}`,
      `Year: ${jobData.vehicleYear}`,
      `License Plate: ${jobData.licensePlate}`
    ];
    
    vehicleDetails.forEach(detail => {
      doc.text(detail, 20, yPosition);
      yPosition += 6;
    });
    
    yPosition += 10;
    
    // Job Details Section
    // Check if we need a new page
    if (yPosition > pageHeight - 50) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFillColor(240, 240, 240);
    doc.rect(15, yPosition - 5, pageWidth - 30, 8, 'F');
    doc.setTextColor(...primaryColor);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('JOB DETAILS', 20, yPosition);
    
    yPosition += 15;
    
    // Job Information
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    
    const jobDetails = [
      `Description: ${jobData.jobDescription}`,
      `Priority: ${jobData.priority}`,
      `Status: ${jobData.status}`,
      `Assigned To: ${jobData.assignedMechanic?.username || 'Unassigned'}`
    ];
    
    jobDetails.forEach(detail => {
      doc.text(detail, 20, yPosition);
      yPosition += 6;
    });
    
    yPosition += 10;
    
    // General Service Section (if exists)
    if (jobData.generalService) {
      // Check if we need a new page
      if (yPosition > pageHeight - 50) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.setFillColor(240, 240, 240);
      doc.rect(15, yPosition - 5, pageWidth - 30, 8, 'F');
      doc.setTextColor(...primaryColor);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('SERVICES REQUESTED', 20, yPosition);
      
      yPosition += 15;
      
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      
      const services = [];
      
      // Washing Services
      if (jobData.generalService.washing?.selected) {
        services.push(`Washing: ${jobData.generalService.washing.type || 'Standard'}`);
      }
      
      // Two Wheeler Services
      if (jobData.generalService.twoWheelerServices) {
        const twoWheelerServices = jobData.generalService.twoWheelerServices;
        if (twoWheelerServices.forkRepair) services.push('Fork Repair');
        if (twoWheelerServices.welding) services.push('Welding');
        if (twoWheelerServices.showCupRepair) services.push('Show Cup Repair');
        if (twoWheelerServices.nutBolt) services.push('Nut & Bolt');
        
        if (twoWheelerServices.tyreChange?.selected) {
          services.push(`Tyre Change: ${twoWheelerServices.tyreChange.type || 'Standard'}`);
        }
        
        if (twoWheelerServices.batteryChange?.selected) {
          services.push(`Battery Change: ${twoWheelerServices.batteryChange.company || 'Standard'}`);
        }
        
        if (twoWheelerServices.customParts?.length > 0) {
          services.push(`Custom Parts: ${twoWheelerServices.customParts.join(', ')}`);
        }
      }
      
      // Engine Services
      if (jobData.generalService.engineService) {
        const engineService = jobData.generalService.engineService;
        if (engineService.halfEngine) services.push('Half Engine Service');
        if (engineService.fullEngine) services.push('Full Engine Service');
        
        if (engineService.engineOil?.selected) {
          services.push(`Engine Oil: ${engineService.engineOil.brand || 'Standard'}`);
        }
      }
      
      if (services.length > 0) {
        services.forEach(service => {
          // Check if we need a new page
          if (yPosition > pageHeight - 40) {
            doc.addPage();
            yPosition = 20;
          }
          
          // Split long service descriptions
          const serviceText = `• ${service}`;
          const splitService = doc.splitTextToSize(serviceText, pageWidth - 40);
          doc.text(splitService, 20, yPosition);
          yPosition += splitService.length * 6;
        });
      } else {
        doc.text('No specific services requested', 20, yPosition);
        yPosition += 6;
      }
      
      yPosition += 10;
    }
    
    // Notes Section
    if (jobData.notes) {
      // Check if we need a new page
      if (yPosition > pageHeight - 50) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.setFillColor(240, 240, 240);
      doc.rect(15, yPosition - 5, pageWidth - 30, 8, 'F');
      doc.setTextColor(...primaryColor);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('ADDITIONAL NOTES', 20, yPosition);
      
      yPosition += 15;
      
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      
      // Split long notes into multiple lines
      const notes = doc.splitTextToSize(jobData.notes, pageWidth - 40);
      doc.text(notes, 20, yPosition);
      yPosition += notes.length * 6;
    }
    
    // Add extra spacing to ensure content doesn't overlap with footer
    yPosition += 20;
    
    // Check if we need a new page for footer
    const footerY = pageHeight - 20;
    if (yPosition > footerY - 15) {
      doc.addPage();
      yPosition = 20;
    }
    
    // Footer
    doc.setFillColor(...secondaryColor);
    doc.rect(0, footerY, pageWidth, 20, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated on: ${new Date().toLocaleDateString('en-GB')} at ${new Date().toLocaleTimeString('en-GB')}`, 20, footerY + 7);
    doc.text('Thank you for choosing Kalyan Tyres!', pageWidth - 20, footerY + 7, { align: 'right' });
    
    // Save the PDF
    const fileName = `JobCard_${jobData._id.slice(-6)}_${jobData.clientName.replace(/\s+/g, '_')}.pdf`;
    doc.save(fileName);
    
    return doc;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};

export const previewJobCardPDF = async (jobData) => {
  try {
    const doc = await generateJobCardPDF(jobData);
    
    // Open PDF in new window for preview
    const pdfBlob = doc.output('blob');
    const pdfUrl = URL.createObjectURL(pdfBlob);
    
    window.open(pdfUrl, '_blank');
    
    // Clean up the URL after a delay
    setTimeout(() => {
      URL.revokeObjectURL(pdfUrl);
    }, 1000);
    
    return pdfUrl;
  } catch (error) {
    console.error('Error previewing PDF:', error);
    throw error;
  }
};
