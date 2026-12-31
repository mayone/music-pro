export const APPS = [
  { name: 'songmaker', copy: [{ from: 'dist', to: '.' }] },
  { name: 'arpeggios', copy: [{ from: 'index.html' }, { from: 'dist' }, { from: 'audio' }, { from: 'LICENSE' }] },
  { name: 'pianoroll', copy: [{ from: 'index.html' }, { from: 'dist' }, { from: 'midi' }, { from: 'LICENSE' }] },
  { name: 'melodymaker', copy: [{ from: 'index.html' }, { from: 'dist' }, { from: 'LICENSE' }] },
  { name: 'harmonics', copy: [{ from: 'index.html' }, { from: 'js' }, { from: 'dist' }, { from: 'LICENSE' }] },
  { name: 'strings', copy: [{ from: 'index.html' }, { from: 'js' }, { from: 'dist' }, { from: 'audio' }, { from: 'LICENSE' }] },
  { name: 'chords', copy: [{ from: 'index.html' }, { from: 'dist' }, { from: 'audio' }, { from: 'LICENSE' }] },
  { name: 'soundwaves', copy: [{ from: 'index.html' }, { from: 'css' }, { from: 'media' }, { from: 'dist' }, { from: 'LICENSE' }] },
]
