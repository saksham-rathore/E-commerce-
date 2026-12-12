type ApiBaseOptions = {
  platform: string;
  configured?: string;
  browserHostname?: string;
  metroHost?: string;
};

export function resolveApiBase({ platform, configured, browserHostname, metroHost }: ApiBaseOptions): string {
  const override = configured?.trim();
  if (override) return override.replace(/\/+$/, '');

  const metroHostname = metroHost?.split(':')[0];
  const host = platform === 'web'
    ? browserHostname || metroHostname || 'localhost'
    : metroHostname || (platform === 'android' ? '10.0.2.2' : 'localhost');
  return `http://${host}:4000`;
}
