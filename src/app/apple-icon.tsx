import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '40px',
          background: 'linear-gradient(135deg, #0284C7 0%, #0369A1 65%, #F59E0B 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
          fontSize: '78px',
          fontWeight: 900,
        }}
      >
        II
      </div>
    ),
    { ...size }
  );
}
