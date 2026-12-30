// Pone el icono y el nombre en el .exe y quita piezas de Windows que no se usan (WebGPU).
const fs = require('fs'), path = require('path');
exports.default = async c => { if (c.electronPlatformName !== 'win32') return;
  const R = await import('resedit'), f = path.join(c.appOutDir, 'Camalapiz.exe'), exe = R.NtExecutable.from(fs.readFileSync(f), { ignoreCert: true }), r = R.NtExecutableResource.from(exe);
  const ico = R.Data.IconFile.from(fs.readFileSync(path.join(__dirname, 'icono.ico'))); const g = R.Resource.IconGroupEntry.fromEntries(r.entries)[0];
  R.Resource.IconGroupEntry.replaceIconsForResource(r.entries, g.id, g.lang, ico.icons.map(i => i.data));
  const v = R.Resource.VersionInfo.fromEntries(r.entries)[0], l = v.getAllLanguagesForStringValues()[0];
  v.setStringValues(l, { ProductName: 'Camalápiz', FileDescription: 'Camalápiz', CompanyName: 'Dempo Studio87', LegalCopyright: 'Dempo Studio87', OriginalFilename: 'Camalapiz.exe' }); v.setFileVersion(1, 0, 0, 0); v.setProductVersion(1, 0, 0, 0); v.outputToResourceEntries(r.entries);
  r.outputResource(exe); fs.writeFileSync(f, Buffer.from(exe.generate()));
  for (const x of ['dxcompiler.dll', 'dxil.dll', 'resources/app-update.yml']) fs.rmSync(path.join(c.appOutDir, x), { force: true }); };
