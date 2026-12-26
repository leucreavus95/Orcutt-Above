import {createRequire} from 'module';import {readFileSync as R} from 'fs';
const ts=createRequire(import.meta.url)('/opt/node22/lib/node_modules/typescript');
const fs=process.argv.slice(2),p=ts.createProgram(fs,{allowJs:true,checkJs:true,noEmit:true,target:99,module:99,noResolve:true,lib:['lib.esnext.d.ts','lib.dom.d.ts']});
for(const f of fs)for(const d of p.getSemanticDiagnostics(p.getSourceFile(f)).concat(p.getSyntacticDiagnostics(p.getSourceFile(f))))if([2304,2552,2451].includes(d.code)||d.code<2000)console.log(f.split('/').pop(),ts.flattenDiagnosticMessageText(d.messageText,' '),d.file.getLineAndCharacterOfPosition(d.start).line+1)
