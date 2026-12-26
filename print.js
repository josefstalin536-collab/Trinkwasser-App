// A4 im Speicher erstellen, ohne Server oder Projekt-Download.
function printFile(preview){
 calc();
 const canvas=document.createElement('canvas');
 canvas.width=1785;canvas.height=2526;
 const c=canvas.getContext('2d',{alpha:false});
 c.scale(3,3);
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const navy='#173c58',teal='#12637b',light='#e7f1f5';
 box(0,0,595,842,'white');
 function text(str,x,y,width,size=9,bold=false,right=false,color=navy){
  c.font=(bold?'bold ':'')+size+'px Arial,sans-serif';
  c.textAlign=right?'right':'left';c.fillStyle=color;
  c.fillText(str||'—',x,y,width);
 }
 function wrap(str,x,y,w,max,size=10){
  c.font=size+'px Arial,sans-serif';
  let line='',n=1;
  for(const ch of (str||'—').match(/\S+\s*|\s+/g)){
   if(line&&n<max&&c.measureText(line+ch).width>w){
    text(line,x,y,w,size);line='';y+=12;n++;
   }
   line+=ch;
  }
  text(line,x,y,w,size);
 }
 text('Trinkwasser · TW 2.2',32,44,260,17,true);
 text('Spitzendurchfluss · DIN 1988-300 · Entwurf',563,43,260,10,false,true);
 box(32,53,531,2,teal);
 const value=id=>$(id).value;
 const choice=id=>$(id).selectedOptions[0].textContent;
 const num=id=>value(id).replace('.',',');
 const out=id=>$(id).textContent;
 const project=[['Projektnummer',value('cost')],['Bauvorhaben',value('project')],['Bearbeiter',value('author')],['Datum',value('date').split('-').reverse().join('.')],['Teilabschnitt',value('part')],['Gebäudetyp',choice('type')]];
 project.forEach(([label,v],i)=>{
  let x=[32,166,395][i%3],w=[125,220,168][i%3],y=i<3?70:111;
  text(label,x,y,w,8,true,false,teal);wrap(v,x,y+13,w,2);
 });
 const columns=[76,86,298,343,389,441,495,558];
 function row(data,y,bold=false){
  data.forEach((v,i)=>text(v,columns[i],y,[43,184,23,41,42,47,50,59][i],9,bold,i!==1));
 }
 box(32,148,531,29,light);
 text('Durchflüsse in l/s',86,159,176,8,true);
 text('Einzelwert',319,159,75,8,true);
 text('Summen',463,159,85,8,true);
 row(['Anzahl','Entnahmestelle','DN','KW','WW','KW','WW','Gesamt'],172,true);
 let y=191;
 for(const tr of $('rows').rows){
  if(tr.classList.contains('group')){
   box(32,y-11,531,16,light);text(tr.textContent,37,y,510,9,true);
  }else{
   row([...tr.cells].map((cell,i)=>i?cell.firstChild.textContent:cell.querySelector('input').value||'0'),y);
   box(32,y+4,531,.4,'#c7d7e0');
  }
  y+=17;
 }
 for(const [label,prefix] of [['Summendurchfluss','s'],['Spitzendurchfluss','p']]){
  text(label+' [l/s]',86,y,245,10,true);
  ['k','w','t'].forEach((key,i)=>text(out(prefix+key),columns[i+5],y,50,9,true,true));y+=17;
 }
 box(32,570,531,72,light);
 text('Spitzendurchfluss gesamt',42,587,280,11,true);
 text('Dauerverbraucher: '+(num('duration')||'0')+' l/s',551,587,210,10,false,true);
 text(out('result'),42,612,502,16,true,false,teal);
 text(out('status')||' ',42,631,500,9);
 text('Hausanschlussleitung',32,666,500,12,true);
 text('Nennweite: '+choice('dn'),32,685,208,10);
 text('Innendurchmesser: '+(num('inner')?num('inner')+' mm':'wie DN'),255,685,300,10);
 text(out('velocity'),32,709,150,15,true,false,teal);
 if(out('warning'))text(out('warning'),192,708,370,10,true,false,'#a12727');
 wrap(document.querySelector('#warning + .muted').textContent,32,728,531,2,9);
 box(32,755,531,1,teal);
 wrap(document.querySelector('footer').textContent,32,771,531,4,8);
 const image=canvas.toDataURL('image/jpeg',.95);
 if(preview)preview.src=image;
 const jpg=atob(image.split(',')[1]);
 canvas.width=canvas.height=1;
 const draw='q 595 0 0 842 0 0 cm /A Do Q';
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
 '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /A 4 0 R >> >> /Contents 5 0 R >>',
 '<< /Type /XObject /Subtype /Image /Width 1785 /Height 2526 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n'+jpg+'\nendstream',
 '<< /Length '+draw.length+' >>\nstream\n'+draw+'\nendstream'];
 let pdf='%PDF-1.4\n',xref='xref\n0 6\n0000000000 65535 f \n';
 objects.forEach((obj,i)=>{xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'});
 pdf+=xref+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF';
 const bytes=new Uint8Array(pdf.length);
 for(let i=0;i<bytes.length;i++)bytes[i]=pdf.charCodeAt(i);
 return new File([bytes],'Trinkwasser.pdf',{type:'application/pdf'});
}
(()=>{
 const modal=$('preview'),help=$('printHelp'),msg=$('pdfMessage'),link=$('pdfLink');
 let file,url,share=false;
 try{share=!!navigator.canShare?.({files:[new File(['%PDF-1.4'],'Trinkwasser.pdf',{type:'application/pdf'})]})}catch{}
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const hint='Im Teilen-Menü „Drucken“ wählen. Zum Speichern „In Dateien sichern“ wählen.';
 $('air').hidden=$('sendPDF').hidden=!share;
 $('paperPrint').hidden=ios&&share;
 if(ios&&share)help.textContent=hint;
 $('direct').onclick=()=>{
  try{
   file=printFile($('proof'));
   url=URL.createObjectURL(file);
   link.href=url;
   msg.textContent=ios&&share?hint:'';
   modal.showModal();
   modal.querySelector('.sheet').scrollTop=0;
  }catch{help.textContent='Vorschau nicht verfügbar. Bitte die App neu öffnen.'}
 };
 $('back').onclick=()=>modal.close();
 modal.onclose=()=>{
  const old=url;
  setTimeout(()=>URL.revokeObjectURL(old),60000);
  $('proof').removeAttribute('src');link.removeAttribute('href');file=null;
 };
 async function send(fromPreview){
  try{await navigator.share({files:[fromPreview?file:printFile()]})}
  catch(e){if(e.name!=='AbortError'){
   if(!fromPreview)$('direct').click();
   msg.textContent='Teilen nicht möglich. Über „PDF herunterladen“ kannst du die Seite separat öffnen.';
  }}
 }
 $('air').onclick=()=>send(false);
 $('sendPDF').onclick=()=>send(true);
 $('paperPrint').onclick=()=>{
  msg.textContent='Falls kein Druckfenster erscheint, nutze „PDF herunterladen“.';
  preparePrint();window.print();
 };
})();
