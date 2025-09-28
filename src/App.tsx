import { useState, useEffect, useId } from 'react';
import { type JwtHeader, generateSignature } from './lib/jwt';

function App() {
  const [header, setHeader] = useState(JSON.stringify({ alg: 'HS256', typ: 'JWT' }, null, 2));
  const [payload, setPayload] = useState(JSON.stringify({ sub: '1234567890', name: 'John Doe', iat: 1516239022 }, null, 2));
  const [secret, setSecret] = useState('your-secret');
  const [signature, setSignature] = useState('');
  const [jwt, setJwt] = useState('');
  const [error, setError] = useState<string | null>(null);

  const headerId = useId();
  const payloadId = useId();
  const secretId = useId();
  const signatureId = useId();
  const jwtId = useId();

  useEffect(() => {
    const generate = async () => {
      setError(null);
      setSignature('');
      setJwt('');

      try {
        const headerObj: JwtHeader = JSON.parse(header);
        const payloadObj = JSON.parse(payload);

        const newSignature = await generateSignature(headerObj, payloadObj, secret);
        setSignature(newSignature);

        const encodedHeader = btoa(JSON.stringify(headerObj)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
        const encodedPayload = btoa(JSON.stringify(payloadObj)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
        setJwt(`${encodedHeader}.${encodedPayload}.${newSignature}`);

      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('An unknown error occurred.');
        }
      }
    };

    generate();
  }, [header, payload, secret]);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4">
      <h1 className="text-4xl font-bold mb-8">JWT Signature Generator</h1>
      <div className="w-full max-w-6xl flex items-center justify-center gap-8">
        {/* Inputs */}
        <div className="flex flex-col gap-4 w-1/2">
          <div className="flex flex-col">
            <label htmlFor={headerId} className="mb-2 font-semibold">Header</label>
            <textarea
              id={headerId}
              value={header}
              onChange={(e) => setHeader(e.target.value)}
              className="h-40 p-2 bg-gray-800 border border-gray-700 rounded-md resize-none font-mono"
            />
          </div>
          <div className="flex flex-col">
            <label htmlFor={payloadId} className="mb-2 font-semibold">Payload</label>
            <textarea
              id={payloadId}
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
              className="h-40 p-2 bg-gray-800 border border-gray-700 rounded-md resize-none font-mono"
            />
          </div>
          <div className="flex flex-col">
            <label htmlFor={secretId} className="mb-2 font-semibold">Secret</label>
            <input
              id={secretId}
              type="text"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              className="p-2 bg-gray-800 border border-gray-700 rounded-md font-mono"
            />
          </div>
        </div>

        {/* Arrow */}
        <div className="flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <title>Data flow arrow</title>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </div>

        {/* Outputs */}
        <div className="flex flex-col gap-4 w-1/2">
          {error && (
            <div className="p-2 bg-red-800 border border-red-700 rounded-md text-white">
              {error}
            </div>
          )}
          {signature && (
            <div className="flex flex-col">
              <label htmlFor={signatureId} className="mb-2 font-semibold">Signature</label>
              <div id={signatureId} className="p-2 bg-gray-800 border border-gray-700 rounded-md break-all font-mono">
                {signature}
              </div>
            </div>
          )}
          {jwt && (
            <div className="flex flex-col">
              <label htmlFor={jwtId} className="mb-2 font-semibold">JWT</label>
              <div id={jwtId} className="p-2 bg-gray-800 border border-gray-700 rounded-md break-all font-mono">
                {jwt}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;