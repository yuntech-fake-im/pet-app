import { render, screen } from '@testing-library/react-native';

import Index from '@/app/index';

jest.mock('expo-router', () => {
  const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    Link: ({ children }: { children: string }) => <Text>{children}</Text>,
  };
});

describe('Index', () => {
  it('shows the dev connection check entry in development', async () => {
    await render(<Index />);
    expect(screen.getByText('連線檢查（開發用）')).toBeOnTheScreen();
  });
});
