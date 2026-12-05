import { resolveServiceUrl } from './service-url';

describe('resolveServiceUrl', () => {
  it('uses the explicit url from .env and strips trailing slashes', () => {
    expect(
      resolveServiceUrl({
        explicitUrl: ' https://api.example.com/ ',
        port: 8000,
        hostUri: '192.168.1.5:8081',
      }),
    ).toBe('https://api.example.com');
  });

  it('falls back to the dev server host ip with the given port', () => {
    expect(resolveServiceUrl({ explicitUrl: '', port: 54321, hostUri: '192.168.1.5:8081' })).toBe(
      'http://192.168.1.5:54321',
    );
  });

  it('ignores a path after the host in hostUri', () => {
    expect(
      resolveServiceUrl({ explicitUrl: undefined, port: 8000, hostUri: '10.0.0.2:8081/--/x' }),
    ).toBe('http://10.0.0.2:8000');
  });

  it('throws a clear error when neither url nor host is available', () => {
    expect(() => resolveServiceUrl({ explicitUrl: undefined, port: 8000, hostUri: null })).toThrow(
      /8000/,
    );
  });
});
