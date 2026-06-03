import { execSync } from 'child_process';
try {
  execSync('git checkout src/pages/Projects.tsx');
  console.log('Restoration successful!');
} catch (err: any) {
  console.log('Error restoring:', err.message);
}
