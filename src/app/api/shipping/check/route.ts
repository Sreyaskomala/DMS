import { NextResponse } from 'next/server';
import {
  detectPinCityMismatch,
  evaluatePincodeDelivery,
} from '@/lib/pincode-serviceability';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pincode = searchParams.get('pincode') || '';
  const coldChain = searchParams.get('coldChain') === 'true';
  const cityState = searchParams.get('cityState') || '';

  const quote = evaluatePincodeDelivery(pincode, coldChain);
  const cityConflict = cityState ? detectPinCityMismatch(pincode, cityState) : null;

  return NextResponse.json(
    { ...quote, cityConflict },
    { status: quote.serviceable ? 200 : 400 }
  );
}
