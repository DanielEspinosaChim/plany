import { GuardedStack } from '@/features/auth/Guarded';

export default function CuentaLayout() {
  return <GuardedStack need="auth" />;
}
