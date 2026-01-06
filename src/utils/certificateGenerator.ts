import jsPDF from 'jspdf';

interface CertificateData {
  studentName: string;
  courseName: string;
  completionDate: string;
  courseCategory?: string;
  courseDuration?: number;
}

export const generateCertificate = (data: CertificateData): void => {
  const { studentName, courseName, completionDate, courseCategory, courseDuration } = data;
  
  // Create PDF in landscape orientation
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Background gradient effect (using rectangles)
  doc.setFillColor(30, 41, 59); // Deep navy
  doc.rect(0, 0, pageWidth, pageHeight, 'F');
  
  // Decorative border
  doc.setDrawColor(45, 212, 191); // Teal accent
  doc.setLineWidth(3);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
  
  // Inner border
  doc.setLineWidth(0.5);
  doc.rect(15, 15, pageWidth - 30, pageHeight - 30);

  // Corner decorations
  const cornerSize = 20;
  doc.setFillColor(45, 212, 191);
  
  // Top left corner
  doc.triangle(10, 10, 10 + cornerSize, 10, 10, 10 + cornerSize, 'F');
  // Top right corner  
  doc.triangle(pageWidth - 10, 10, pageWidth - 10 - cornerSize, 10, pageWidth - 10, 10 + cornerSize, 'F');
  // Bottom left corner
  doc.triangle(10, pageHeight - 10, 10 + cornerSize, pageHeight - 10, 10, pageHeight - 10 - cornerSize, 'F');
  // Bottom right corner
  doc.triangle(pageWidth - 10, pageHeight - 10, pageWidth - 10 - cornerSize, pageHeight - 10, pageWidth - 10, pageHeight - 10 - cornerSize, 'F');

  // Header - "CERTIFICATE"
  doc.setTextColor(45, 212, 191);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text('CERTIFICATE', pageWidth / 2, 40, { align: 'center' });

  // Main title - "of Completion"
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(36);
  doc.setFont('helvetica', 'bold');
  doc.text('of Completion', pageWidth / 2, 55, { align: 'center' });

  // Decorative line under title
  doc.setDrawColor(45, 212, 191);
  doc.setLineWidth(1);
  doc.line(pageWidth / 2 - 50, 62, pageWidth / 2 + 50, 62);

  // "This certifies that"
  doc.setTextColor(200, 200, 200);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('This certifies that', pageWidth / 2, 78, { align: 'center' });

  // Student name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text(studentName, pageWidth / 2, 95, { align: 'center' });

  // Decorative line under name
  doc.setDrawColor(45, 212, 191);
  doc.setLineWidth(0.5);
  doc.line(pageWidth / 2 - 60, 100, pageWidth / 2 + 60, 100);

  // "has successfully completed"
  doc.setTextColor(200, 200, 200);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('has successfully completed the course', pageWidth / 2, 115, { align: 'center' });

  // Course name
  doc.setTextColor(45, 212, 191);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  
  // Handle long course names
  const maxWidth = pageWidth - 60;
  const courseNameLines = doc.splitTextToSize(courseName, maxWidth);
  doc.text(courseNameLines, pageWidth / 2, 130, { align: 'center' });

  // Course details (category and duration)
  const detailsY = 130 + (courseNameLines.length * 8);
  if (courseCategory || courseDuration) {
    doc.setTextColor(180, 180, 180);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const details = [
      courseCategory && `Category: ${courseCategory}`,
      courseDuration && `Duration: ${courseDuration} hours`
    ].filter(Boolean).join('  •  ');
    doc.text(details, pageWidth / 2, detailsY + 5, { align: 'center' });
  }

  // Completion date
  const dateY = detailsY + 20;
  doc.setTextColor(200, 200, 200);
  doc.setFontSize(11);
  doc.text(`Completed on ${completionDate}`, pageWidth / 2, dateY, { align: 'center' });

  // Certificate ID (random for uniqueness)
  const certificateId = `CERT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(8);
  doc.text(`Certificate ID: ${certificateId}`, pageWidth / 2, pageHeight - 20, { align: 'center' });

  // Platform name
  doc.setTextColor(45, 212, 191);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('EduPlatform', pageWidth / 2, pageHeight - 30, { align: 'center' });

  // Award icon (simple representation)
  const iconX = pageWidth / 2;
  const iconY = dateY + 20;
  doc.setFillColor(45, 212, 191);
  doc.circle(iconX, iconY, 8, 'F');
  doc.setFillColor(30, 41, 59);
  doc.circle(iconX, iconY, 5, 'F');
  doc.setFillColor(45, 212, 191);
  doc.circle(iconX, iconY, 3, 'F');

  // Save the PDF
  const fileName = `Certificate-${courseName.replace(/[^a-zA-Z0-9]/g, '-')}.pdf`;
  doc.save(fileName);
};
