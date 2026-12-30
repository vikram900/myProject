import admin from 'firebase-admin'
import { readFileSync } from 'fs';
import { join } from 'path';

const serviceAccount = JSON.parse(
    readFileSync(join(process.cwd(), 'firebase-messaging.json'), 'utf8')
);

const app = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
})

export const firebase = app
