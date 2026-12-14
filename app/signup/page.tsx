import { redirect } from 'next/navigation';

// Accounts are gone: students post without signing up. Old links land on the review form.
export default function SignupPage() {
  redirect('/review/new');
}
