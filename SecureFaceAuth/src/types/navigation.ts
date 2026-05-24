/**
 * Type-safe navigation parameter list.
 */
import type { AuthenticationResult } from './index';

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  Enrollment: { userId: string };
  Authenticate: undefined;
  Liveness: { userId?: string; mode: 'enroll' | 'verify' };
  Result: { result: AuthenticationResult };
  SyncDashboard: undefined;
  Settings: undefined;
  Home: undefined;
};
