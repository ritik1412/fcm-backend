import admin from 'firebase-admin';
import fs from 'fs';
import config from './index';

function loadServiceAccount(): Record<string, unknown> {
  const filePath = config.firebase.serviceAccountKeyPath;

  if (!fs.existsSync(filePath)) {
    throw new Error(
      `Service account key not found at: ${filePath}. `
    );
  }

  let raw: string = fs.readFileSync(filePath, 'utf8');

  let parsed: Record<string, unknown> = JSON.parse(raw);

  return parsed;
}

const serviceAccount = loadServiceAccount();

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
});

export default admin;
