import { GuardedStack } from '@/features/auth/components/Guarded';

export default function CuentaLayout() {
  return <GuardedStack need="auth" />;
}
