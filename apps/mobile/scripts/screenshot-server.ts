import { createServer } from 'node:http';
import { sampleReading } from '../src/dev/sample-api.ts';

const serverPort = 8080;

export interface SampleServer {
  answered: (pathname: string) => boolean;
  close: () => void;
}

export async function startSampleServer(): Promise<SampleServer> {
  const answered = new Set<string>();
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    const reading = sampleReading(pathname);
    if (reading === undefined) {
      process.stdout.write(`No sample for ${request.method} ${pathname}, add it to src/dev/sample-api.ts\n`);
    } else {
      answered.add(pathname);
    }
    response.writeHead(reading === undefined ? 404 : 200, { 'content-type': 'application/json' });
    response.end(JSON.stringify(reading ?? {}));
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(serverPort, '127.0.0.1', resolve);
  });
  return {
    answered: (pathname) => answered.has(pathname),
    close: () => {
      server.close();
      server.closeAllConnections();
    },
  };
}
