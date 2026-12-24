import { createServer } from 'node:http';
import { stubResponse } from '../../web/scripts/stub-response.ts';

const loopback = '127.0.0.1';

export interface StubServer {
  port: number;
  url: string;
  unknownRequests: string[];
  close: () => void;
}

export async function startStubServer(): Promise<StubServer> {
  const unknownRequests: string[] = [];
  const server = createServer((request, response) => {
    const { method = 'GET', url = '/' } = request;
    const body = stubResponse(new URL(url, 'http://stub').pathname, method, 'guest');
    if (body === undefined) {
      unknownRequests.push(`${method} ${url}`);
    }
    response.writeHead(body === undefined ? 501 : 200, { 'content-type': 'application/json' });
    response.end(JSON.stringify(body === undefined ? { error: `No stub for ${method} ${url}` } : body));
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, loopback, resolve);
  });
  const address = server.address();
  if (address === null || typeof address === 'string') {
    throw new Error('The stub server did not report its port.');
  }
  const { port } = address;
  return {
    port,
    url: `http://${loopback}:${port}`,
    unknownRequests,
    close: () => {
      server.close();
      server.closeAllConnections();
    },
  };
}
