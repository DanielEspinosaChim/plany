import { GuardedStack } from '@/features/auth/components/Guarded';

export default function AdminLayout() {
  return <GuardedStack need="admin" />;
}
