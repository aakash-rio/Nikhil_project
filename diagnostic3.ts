import * as fs from 'fs';
import * as path from 'path';

const filePath = path.resolve(process.cwd(), 'src/pages/Projects.tsx');
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split(/\r?\n/);

for (let i = 975; i < 1025; i++) {
  console.log(`${i}: ${lines[i]}`);
}
