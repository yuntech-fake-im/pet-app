import { Redirect, Stack } from 'expo-router';

import { ConnectionCheckScreen } from '@/features/dev-tools/connection-check-screen';

export default function ConnectionRoute() {
  if (!__DEV__) {
    return <Redirect href="/" />;
  }
  return (
    <>
      <Stack.Screen options={{ title: '連線檢查（開發用）' }} />
      <ConnectionCheckScreen />
    </>
  );
}
