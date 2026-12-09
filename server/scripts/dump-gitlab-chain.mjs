// `heroku run node server/scripts/dump-gitlab-chain.mjs`

import tls from 'node:tls';
import { exit } from 'node:process';

if (!process.env.GITLAB_URL) {
  console.log('GITLAB_URL is not set');
  exit(1);
}

const { hostname, port } = new URL(process.env.GITLAB_URL);
const flatten = (field) => String(field || '').replace(/\n/g, ' | ');

await new Promise((resolve) => {
  // rejectUnauthorized is off on purpose: the whole point is to inspect a
  // chain that Node has already refused to trust.
  const socket = tls.connect(
    {
      host: hostname,
      port: port || 443,
      servername: hostname,
      rejectUnauthorized: false
    },
    () => {
      console.log(`connected to ${hostname}:${port || 443}`);
      console.log(`authorized: ${socket.authorized}`);
      console.log(`authorizationError: ${socket.authorizationError}`);

      let cert = socket.getPeerX509Certificate();
      let depth = 0;
      while (cert) {
        console.log(`\n===== [${depth}] =====`);
        console.log(`subject:    ${flatten(cert.subject)}`);
        console.log(`issuer:     ${flatten(cert.issuer)}`);
        console.log(`validFrom:  ${cert.validFrom}`);
        console.log(`validTo:    ${cert.validTo}`);
        console.log(`ca:         ${cert.ca}`);
        console.log(`infoAccess: ${flatten(cert.infoAccess)}`);
        console.log(cert.toString());

        // A self-signed root points at itself; an incomplete chain just stops.
        const issuer = cert.issuerCertificate;
        if (!issuer || issuer === cert) {
          break;
        }
        cert = issuer;
        depth += 1;
      }

      socket.end();
      resolve();
    }
  );

  socket.on('error', (err) => {
    console.log(`connection failed: ${err.code}: ${err.message}`);
    exit(1);
  });
});
