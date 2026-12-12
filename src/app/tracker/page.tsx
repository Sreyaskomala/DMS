import { permanentRedirect } from 'next/navigation';

export default function TrackerRedirectPage() {
  permanentRedirect('/track');
}
