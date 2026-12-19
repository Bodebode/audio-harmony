import { afterEach, expect, it } from 'bun:test';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const media = ['songs/Irorun.mp3', 'songs/Igbagbo-Mi.mp3', 'lovable-uploads/irorun-artwork.jpg', 'lovable-uploads/igbagbo-mi-artwork.jpg'];
const temporary: string[] = [];
afterEach(() => temporary.splice(0).forEach(path => rmSync(path, { recursive: true, force: true })));

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'alkeplay-ios-'));
  temporary.push(root);
  mkdirSync(join(root, 'scripts'));
  copyFileSync('scripts/verify-ios-bundle.sh', join(root, 'scripts/verify-ios-bundle.sh'));
  for (const directory of ['public', 'dist', 'ios/App/App/public', 'App.app/public']) {
    mkdirSync(join(root, directory, 'assets'), { recursive: true });
    writeFileSync(join(root, directory, 'index.html'), '<html></html>');
    writeFileSync(join(root, directory, 'assets/app.js'), media.map(path => JSON.stringify('/' + path)).join(';'));
    for (const file of media) {
      mkdirSync(join(root, directory, file, '..'), { recursive: true });
      writeFileSync(join(root, directory, file), 'media fixture ' + file);
    }
  }
  return root;
}

function verify(root: string, built = true) {
  return spawnSync('sh', [join(root, 'scripts/verify-ios-bundle.sh'), ...(built ? [join(root, 'App.app/public')] : [])], { encoding: 'utf8' });
}

it('passes for matching source, build, synced files, and final iOS bundle', () => {
  const root = fixture();
  expect(verify(root).status).toBe(0);
  expect(verify(root, false).stdout).toContain('PASSED');
});

for (const directory of ['public', 'dist', 'ios/App/App/public', 'App.app/public']) {
  for (const file of media) {
    it(`blocks missing ${file} in ${directory}`, () => {
      const root = fixture();
      rmSync(join(root, directory, file));
      const result = verify(root);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain(file);
    });
  }
}

it('blocks an empty cover', () => {
  const root = fixture();
  writeFileSync(join(root, 'App.app/public', media[2]), '');
  expect(verify(root).status).toBe(1);
});

for (const directory of ['dist', 'ios/App/App/public', 'App.app/public']) {
  it(`blocks outdated bytes in ${directory}`, () => {
    const root = fixture();
    writeFileSync(join(root, directory, media[0]), 'old recording');
    expect(verify(root).stderr).toContain('Outdated or different file');
    expect(verify(root).status).toBe(1);
  });
  it(`blocks stale JavaScript without local media references in ${directory}`, () => {
    const root = fixture();
    writeFileSync(join(root, directory, 'assets/app.js'), 'const oldCatalogue = [];');
    expect(verify(root).status).toBe(1);
    expect(verify(root).stderr).toContain('Compiled app does not reference bundled media');
  });
}

it('blocks missing web entry point', () => {
  const root = fixture();
  rmSync(join(root, 'App.app/public/index.html'));
  expect(verify(root).status).toBe(1);
});

it('runs automatically after Xcode copies app resources and checks the built bundle', () => {
  const project = readFileSync('ios/App/App.xcodeproj/project.pbxproj', 'utf8');
  const phases = project.match(/buildPhases = \(([\s\S]*?)\);/)![1];
  expect(phases.indexOf('Verify AlkePlay Bundle')).toBeGreaterThan(phases.indexOf('Resources'));
  expect(project).toContain('alwaysOutOfDate = 1;');
  expect(project).toContain('${TARGET_BUILD_DIR}/${UNLOCALIZED_RESOURCES_FOLDER_PATH}/public');
  expect(project).toContain('verify-ios-bundle.sh');
});