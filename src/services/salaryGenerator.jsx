import jsPDF from 'jspdf';

const generateSalarySlip = ({ fileTitle, formData }) => {
  const doc = new jsPDF();
  let y = 15;
  const leftX = 10;
  const rightX = 200;

  // Header
  doc.setFontSize(14);
  doc.setTextColor('#000000');
  doc.text(formData['Employee Name'], leftX, y);
  y += 7;

  doc.setFontSize(10);
  doc.setTextColor('#666666');
  doc.text('161 Division St, Welland, ON 65J 2WE, Canada', leftX, y);
  y += 10;

  // Divider
  doc.setDrawColor('#B3D5D3');
  doc.line(leftX, y, rightX, y);
  y += 8;

  // Payslip Heading
  doc.setFontSize(12);
  doc.setTextColor('#000000');
  doc.text(`Payslip for ${formData['Pay Period']}`, leftX, y);
  y += 6;

  doc.setFontSize(11);
  doc.setTextColor('#03726C');
  doc.text('EMPLOYEE PAY SUMMARY', leftX, y);
  y += 8;

  // Employee Info
  doc.setFontSize(10);
  doc.setTextColor('#000000');
  doc.text(`Employee Name: ${formData['Employee Name']}`, leftX, y);
  y += 5;
  doc.text(`Department: ${formData['Department']}`, leftX, y);
  y += 5;
  doc.text(`Pay Period: ${formData['Pay Period']}`, leftX, y);
  y += 5;

  // Net Pay Info (right-aligned)
  const netY = y - 15;
  doc.setFontSize(10);
  doc.setTextColor('#666666');
  doc.text('Employee Net Pay', rightX - 60, netY);
  doc.setFontSize(14);
  doc.setTextColor('#03726C');
  doc.setFont(undefined, 'bold');
  doc.text(`PKR ${formData['Net Pay']}`, rightX - 60, netY + 7);
  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);
  doc.setTextColor('#666666');
  doc.text(`Notes: ${formData['Notes']}`, rightX - 60, netY + 14);

  // Divider
  y += 10;
  doc.setDrawColor('#B3D5D3');
  doc.line(leftX, y, rightX, y);
  y += 8;

  // Earnings Section
  doc.setFontSize(11);
  doc.setTextColor('#03726C');
  doc.text('Earnings', leftX, y);
  doc.text('Amount', leftX + 60, y);
  y += 6;

  doc.setDrawColor('#B3D5D3');
  doc.setLineWidth(0.2);
  doc.line(leftX, y, rightX, y);
  y += 6;

  const earnings = [
    { label: 'Base Salary', value: formData['Base Salary'] },
    {
      label: 'Commission',
      value: `USD $${formData['Commission (USD)']} × ${formData['Dollar Rate']} = PKR ${formData['Commission (PKR)']}`,
    },
    { label: 'Bounty', value: `PKR ${formData['Bounty']}` },
  ];

  earnings.forEach((item) => {
    doc.setFontSize(10);
    doc.setTextColor('#000000');
    doc.text(item.label, leftX, y);
    doc.text(item.value.toString(), leftX + 60, y, { align: 'right' });
    y += 6;
  });

  // Gross Earnings
  doc.setFont(undefined, 'bold');
  doc.text('Gross Earnings', leftX, y);
  doc.text(`PKR ${formData['Gross Earnings']}`, leftX + 60, y, { align: 'right' });
  doc.setFont(undefined, 'normal');
  y += 10;

  // Divider
  doc.line(leftX, y, rightX, y);
  y += 8;

  // Deductions Section
  doc.setFontSize(11);
  doc.setTextColor('#03726C');
  doc.text('Deductions', leftX, y);
  doc.text('Amount', leftX + 60, y);
  y += 6;

  doc.setDrawColor('#B3D5D3');
  doc.line(leftX, y, rightX, y);
  y += 6;

  doc.setFontSize(10);
  doc.setTextColor('#000000');
  doc.text('Leaves Deduction', leftX, y);
  doc.text(`PKR ${formData['Leaves Deduction']}`, leftX + 60, y, { align: 'right' });
  y += 6;

  doc.setFont(undefined, 'bold');
  doc.text('Total Deductions', leftX, y);
  doc.text(`PKR ${formData['Leaves Deduction']}`, leftX + 60, y, { align: 'right' });
  doc.setFont(undefined, 'normal');
  y += 10;

  // NET PAY Highlight
  doc.setFillColor(238, 249, 249); // #EEF9F9
  doc.roundedRect(leftX, y, 190, 12, 2, 2, 'F');
  doc.setFontSize(10);
  doc.setTextColor('#000000');
  doc.setFont(undefined, 'bold');
  doc.text(`NET PAY (Gross – Deductions): PKR ${formData['Net Pay']}`, leftX + 2, y + 8);
  y += 18;

  // Final Total
  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.setTextColor('#000000');
  doc.text(`Total Net Payable: PKR ${formData['Net Pay']}`, leftX, y);

  // Save the PDF
  doc.save(`${fileTitle}.pdf`);
};

export default generateSalarySlip;
