import { GuardedStack } from '@/features/auth/Guarded';

export default function AdminLayout() {
  return <GuardedStack need="admin" />;
}
