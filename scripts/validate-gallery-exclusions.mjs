// Run from the repository root before every gallery import or publication:
// node scripts/validate-gallery-exclusions.mjs
// A policy exclusion applies to every derived version of a frame, not only its filename.
import {readFile,readdir} from 'node:fs/promises';
import {resolve,relative,extname} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';

export function isExcludedPhoto(photo,policy){
  return policy.exclusions.some(p=>String(photo.sourcePhotoId)===String(p.sourcePhotoId)||photo.filename===p.filename||[p.fullSHA256,...p.variantSHA256].includes(photo.sha256)||String(photo.assetSource||'').includes(p.sourceImageKey)||['src','thumb360','thumb720'].some(k=>p.removedWebsitePaths.includes('gallery/'+photo[k])));
}
export async function validateGalleryExclusions(root=process.cwd()){
  const policy=JSON.parse(await readFile(resolve(root,'gallery/exclusions.json'),'utf8'));
  const manifest=JSON.parse(await readFile(resolve(root,'gallery/manifest.json'),'utf8'));
  const problems=manifest.filter(p=>isExcludedPhoto(p,policy)).map(p=>'Excluded gallery photo: '+p.filename);
  const paths=new Set(policy.exclusions.flatMap(p=>p.removedWebsitePaths));
  const hashes=new Set(policy.exclusions.flatMap(p=>[p.fullSHA256,...p.variantSHA256]));
  async function walk(dir){
    for(const e of await readdir(dir,{withFileTypes:true})){
      if(['.git','node_modules','.vercel'].includes(e.name))continue;
      const path=resolve(dir,e.name);if(e.isDirectory()){await walk(path);continue;}
      const rel=relative(root,path).replaceAll('\\','/');
      if(paths.has(rel))problems.push('Excluded asset path restored: '+rel);
      if(!['.jpg','.jpeg','.png','.webp','.avif','.gif'].includes(extname(rel).toLowerCase()))continue;
      const sha=createHash('sha256').update(await readFile(path)).digest('hex');
      if(hashes.has(sha))problems.push('Excluded image bytes restored: '+rel);
    }
  }
  await walk(resolve(root));
  if(problems.length)throw Error(problems.join('\n'));
  return {photos:manifest.length,exclusions:policy.exclusions.length};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  validateGalleryExclusions().then(x=>console.log('Gallery exclusion validation passed',x)).catch(e=>{console.error(e.message);process.exitCode=1;});
}
