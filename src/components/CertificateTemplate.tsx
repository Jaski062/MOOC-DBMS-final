import React from 'react';

interface CertificateTemplateProps {
  studentName: string;
  courseName: string;
  date: string;
  certificateId: string;
}

const CertificateTemplate = React.forwardRef<HTMLDivElement, CertificateTemplateProps>(
  ({ studentName, courseName, date, certificateId }, ref) => {
    return (
      <div
        ref={ref}
        style={{
          width: '800px',
          height: '600px',
          padding: '40px',
          background: '#fff',
          border: '10px solid #1e3a8a',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          fontFamily: "'Inter', sans-serif",
          color: '#1e293b',
          boxShadow: '0 0 20px rgba(0,0,0,0.1)',
        }}
      >
        {/* Borders and Decorations */}
        <div style={{ position: 'absolute', top: '10px', left: '10px', right: '10px', bottom: '10px', border: '2px solid #3b82f6', pointerEvents: 'none' }} />
        
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '48px', fontWeight: '900', color: '#1e3a8a', letterSpacing: '2px', textTransform: 'uppercase' }}>Certificate</div>
          <div style={{ fontSize: '18px', fontWeight: '600', color: '#64748b', letterSpacing: '4px', textTransform: 'uppercase', marginTop: '-5px' }}>of Completion</div>
        </div>

        <div style={{ fontSize: '16px', color: '#475569', marginBottom: '10px' }}>THIS IS TO CERTIFY THAT</div>
        
        <div style={{ fontSize: '32px', fontWeight: '800', color: '#0f172a', borderBottom: '2px solid #cbd5e1', padding: '10px 40px', marginBottom: '20px' }}>
          {studentName}
        </div>

        <div style={{ fontSize: '16px', color: '#475569', marginBottom: '10px' }}>HAS SUCCESSFULLY COMPLETED THE COURSE</div>

        <div style={{ fontSize: '24px', fontWeight: '700', color: '#1e3a8a', marginBottom: '30px', maxWidth: '80%' }}>
          {courseName}
        </div>

        <div style={{ display: 'flex', width: '100%', justifyContent: 'space-around', alignItems: 'flex-end', marginTop: '40px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#0f172a', borderBottom: '1px solid #94a3b8', paddingBottom: '5px', width: '150px' }}>
               {date}
            </div>
            <div style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', marginTop: '5px' }}>Date Issued</div>
          </div>

          {/* Seal Graphic Placeholder */}
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#fbbf24', border: '4px double #d97706', display: 'flex', alignItems: 'center', justifyItems: 'center', color: '#d97706', fontSize: '10px', fontWeight: 'bold', transform: 'rotate(-10deg)', opacity: 0.8 }}>
             OFFICIAL SEAL
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#0f172a', borderBottom: '1px solid #94a3b8', paddingBottom: '5px', width: '150px', fontStyle: 'italic' }}>
               Dr. Anitha Reddy
            </div>
            <div style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', marginTop: '5px' }}>Registrar</div>
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: '20px', left: '40px', fontSize: '10px', color: '#94a3b8' }}>
          Verify at: mooc-dbms.edu/verify/{certificateId}
        </div>
        <div style={{ position: 'absolute', bottom: '20px', right: '40px', fontSize: '10px', color: '#94a3b8' }}>
          Certificate ID: {certificateId}
        </div>
      </div>
    );
  }
);

CertificateTemplate.displayName = 'CertificateTemplate';

export default CertificateTemplate;
