const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const { sendEmail } = require('../config/email');
const Certificate = require('../models/Certificate');

class CertificateService {
  async generateCertificate(studentId, courseId, score) {
    try {
      // Generate unique certificate ID
      const certificateId = `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      // Generate QR code
      const qrCodeData = JSON.stringify({
        certificateId,
        studentId,
        courseId,
        score,
        issuedAt: new Date().toISOString()
      });
      
      const qrCodePath = await this.generateQRCode(qrCodeData, certificateId);
      
      // Generate PDF certificate
      const pdfPath = await this.generatePDF(certificateId, score, qrCodePath);
      
      // Create certificate record
      const certificate = new Certificate({
        certificateId,
        studentId,
        courseId,
        score,
        passed: score >= 33,
        pdfFile: pdfPath,
        qrCode: qrCodePath
      });
      
      await certificate.save();
      
      // Clean up temporary files
      if (fs.existsSync(qrCodePath)) {
        fs.unlinkSync(qrCodePath);
      }
      
      return certificate;
    } catch (error) {
      console.error('Certificate generation error:', error);
      throw error;
    }
  }

  async generateQRCode(data, certificateId) {
    try {
      const qrCodePath = path.join(process.env.UPLOAD_PATH || 'uploads', `qr-${certificateId}.png`);
      await QRCode.toFile(qrCodePath, data);
      return qrCodePath;
    } catch (error) {
      console.error('QR code generation error:', error);
      throw error;
    }
  }

  async generatePDF(certificateId, score, qrCodePath) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          layout: 'landscape'
        });
        
        const pdfPath = path.join(process.env.UPLOAD_PATH || 'uploads', `cert-${certificateId}.pdf`);
        const stream = fs.createWriteStream(pdfPath);
        
        doc.pipe(stream);
        
        // Add certificate content
        doc.fontSize(24)
           .text('Certificate of Completion', { align: 'center' })
           .moveDown();
        
        doc.fontSize(16)
           .text('This is to certify that', { align: 'center' })
           .moveDown();
        
        doc.fontSize(20)
           .text('Student Name', { align: 'center' })
           .moveDown();
        
        doc.fontSize(14)
           .text('has successfully completed the course', { align: 'center' })
           .moveDown();
        
        doc.fontSize(18)
           .text('Course Title', { align: 'center' })
           .moveDown();
        
        doc.fontSize(12)
           .text(`Score: ${score}%`, { align: 'center' })
           .moveDown();
        
        doc.fontSize(10)
           .text(`Certificate ID: ${certificateId}`, { align: 'center' })
           .moveDown();
        
        doc.fontSize(10)
           .text(`Issued on: ${new Date().toLocaleDateString()}`, { align: 'center' });
        
        // Add QR code
        if (fs.existsSync(qrCodePath)) {
          doc.image(qrCodePath, 650, 200, { width: 100, height: 100 });
        }
        
        doc.end();
        
        stream.on('finish', () => {
          resolve(pdfPath);
        });
        
        stream.on('error', reject);
      } catch (error) {
        reject(error);
      }
    });
  }

  async sendCertificateEmail(studentEmail, certificatePath, studentName, courseTitle) {
    try {
      const subject = 'Larnik E-Learning - Course Completion Certificate';
      const html = `
        <h2>Congratulations!</h2>
        <p>Dear ${studentName},</p>
        <p>You have successfully completed the course: <strong>${courseTitle}</strong></p>
        <p>Your certificate is attached to this email.</p>
        <p>Thank you for choosing Larnik E-Learning Platform!</p>
      `;
      
      const attachments = [{
        filename: 'certificate.pdf',
        path: certificatePath
      }];
      
      const result = await sendEmail(studentEmail, subject, html, attachments);
      return result.success;
    } catch (error) {
      console.error('Certificate email error:', error);
      return false;
    }
  }

  async verifyCertificate(certificateId) {
    try {
      const certificate = await Certificate.findOne({ certificateId, isActive: true });
      if (!certificate) {
        return { valid: false, message: 'Certificate not found' };
      }
      
      return {
        valid: true,
        certificate: {
          certificateId: certificate.certificateId,
          studentId: certificate.studentId,
          courseId: certificate.courseId,
          score: certificate.score,
          passed: certificate.passed,
          issuedAt: certificate.issuedAt
        }
      };
    } catch (error) {
      console.error('Certificate verification error:', error);
      throw error;
    }
  }
}

module.exports = new CertificateService();
