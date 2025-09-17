import jsPDF from 'jspdf';

const generateAndDownloadClientFilePdf = ({ fileTitle, formData }) => {
  const doc = new jsPDF();
  const pageHeight = doc.internal.pageSize.height;
  let y = 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(`Client File: ${fileTitle || 'N/A'}`, 10, y);
  y += 10;

  const sections = [
    {
      title: 'Basic Info',
      fields: ['First Name', 'Last Name', 'Date', 'Phone Number']
    },
    {
      title: 'Business Details',
      fields: ['Business Name', 'Business Link', 'Fronter Name', 'Closer Name']
    },
    {
      title: 'Service Info',
      fields: ['Services', 'Working Days and Hours', 'Area/Radius Miles', 'Closing Notes']
    },
    {
      title: 'Upsell & Payment Info',
      fields: ['Upsell Notes', 'Any Upsell', 'Google Listing', 'AIO Price', 'Card Details']
    }
  ];

  const addSection = (title, fields) => {
    if (y + 15 > pageHeight) {
      doc.addPage();
      y = 20;
    }

    // Section title
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(33);
    doc.text(title, 10, y);
    y += 8;

    // Field rows
    fields.forEach((key, index) => {
      const value = formData[key] || 'N/A';
      const label = `${key}:`;
      const textLines = doc.splitTextToSize(`${label} ${value}`, 90);
      const blockHeight = textLines.length * 6;

      if (y + blockHeight > pageHeight) {
        doc.addPage();
        y = 20;
      }

      const colX = index % 2 === 0 ? 12 : 110;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(60);
      doc.text(textLines, colX, y);

      // Only increase y after 2 columns are filled
      if (index % 2 !== 0 || index === fields.length - 1) {
        y += blockHeight + 4;
      }
    });

    // Horizontal line after each section
    doc.setDrawColor(200);
    doc.line(10, y, 200, y);
    y += 10;
  };

  sections.forEach(section => {
    addSection(section.title, section.fields);
  });

  doc.save(`${fileTitle || 'client-file'}.pdf`);
};

export default generateAndDownloadClientFilePdf;
