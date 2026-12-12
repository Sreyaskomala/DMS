import { ImageResponse } from 'next/og';

export const alt =
  'Insulin Inside — India’s Dedicated Diabetes, Insulin & CGM Store (Type 1 TD1 & Type 2)';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(135deg, #F0F9FF 0%, #FFFFFF 55%, #E0F2FE 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '76px',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '36px' }}>
          <div
            style={{
              width: '54px',
              height: '54px',
              background: '#0284C7',
              borderRadius: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '26px',
              fontWeight: 900,
            }}
          >
            II
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ color: '#0F172A', fontSize: '28px', fontWeight: 900 }}>
              INSULIN INSIDE
            </span>
            <span
              style={{
                color: '#0284C7',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '2.5px',
                textTransform: 'uppercase',
              }}
            >
              India’s Dedicated Diabetes &amp; CGM Store
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignSelf: 'flex-start',
            background: '#FEF3C7',
            border: '1px solid #FDE68A',
            borderRadius: '999px',
            padding: '8px 18px',
            marginBottom: '26px',
            color: '#92400E',
            fontSize: '14px',
            fontWeight: 800,
          }}
        >
          TYPE 1 (TD1) · TYPE 2 · CGM SENSORS · COLD-CHAIN INSULIN
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            color: '#0F172A',
            fontSize: '56px',
            fontWeight: 900,
            lineHeight: '1.05',
            marginBottom: '22px',
          }}
        >
          <span>Everything for Diabetes,</span>
          <span style={{ color: '#0284C7' }}>Insulin &amp; CGMs in India.</span>
        </div>

        <div style={{ color: '#475569', fontSize: '22px', maxWidth: '860px', lineHeight: '1.4' }}>
          FreeStyle Libre 2 Plus · Sinocare iCan i6 · Linx CGM · FreeStyle Libre 14-Day ·
          Cold-Chain Insulins &amp; Oral Medicines (4–5 Day Pan-India Delivery).
        </div>
      </div>
    ),
    { ...size }
  );
}
