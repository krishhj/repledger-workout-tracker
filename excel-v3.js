// A small, dependency-free XLSX writer. Cells use inline strings and numeric values.
(function () {
  const encoder = new TextEncoder();
  const xml = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
  const crcTable = Array.from({length:256}, (_, n) => {
    for(let k=0;k<8;k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
  });
  function crc32(bytes) {
    let c=0xffffffff;
    for(const b of bytes) c=crcTable[(c^b)&255]^(c>>>8);
    return (c^0xffffffff)>>>0;
  }
  function zip(files) {
    const parts=[], central=[]; let offset=0, size=0;
    for(const [name,content] of Object.entries(files)) {
      const n=encoder.encode(name), d=encoder.encode(content), crc=crc32(d);
      const local=new Uint8Array(30+n.length), lv=new DataView(local.buffer);
      lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x800,true);
      lv.setUint16(12,0x21,true);lv.setUint32(14,crc,true);lv.setUint32(18,d.length,true);lv.setUint32(22,d.length,true);lv.setUint16(26,n.length,true);local.set(n,30);
      const c=new Uint8Array(46+n.length), cv=new DataView(c.buffer);
      cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint16(14,0x21,true);
      cv.setUint32(16,crc,true);cv.setUint32(20,d.length,true);cv.setUint32(24,d.length,true);cv.setUint16(28,n.length,true);cv.setUint32(42,offset,true);c.set(n,46);
      parts.push(local,d);central.push(c);offset+=local.length+d.length;size+=c.length;
    }
    const end=new Uint8Array(22), ev=new DataView(end.buffer);
    ev.setUint32(0,0x06054b50,true);ev.setUint16(8,central.length,true);ev.setUint16(10,central.length,true);ev.setUint32(12,size,true);ev.setUint32(16,offset,true);
    return new Blob([...parts,...central,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }
  function createWorkoutWorkbook(entries) {
    const rows=[['Date','Activity','Set','Reps','Weight','Unit','Type','Duration (min)','Distance','Distance unit','Pace (min/unit)']];
    for(const e of [...entries].sort((a,b)=>a.date.localeCompare(b.date))) {
      const type=e.type==='cardio'||e.type==='running'?e.type:'strength';
      if(type==='strength')e.sets.forEach((s,i)=>rows.push([e.date,e.name,i+1,s.reps,s.weight,e.unit,type,'','','','']));
      else {
        const per=e.distance?Math.round(e.durationSec/e.distance):null;
        const pace=per===null?'':Math.floor(per/60)+':'+String(per%60).padStart(2,'0')+' /'+e.distanceUnit;
        rows.push([e.date,e.name,'','','','',type,Math.round(e.durationSec/60*10000)/10000,e.distance??'',e.distance?e.distanceUnit:'',pace]);
      }
    }
    const sheet=rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((v,j)=>{
      const ref=String.fromCharCode(65+j)+(i+1);
      return typeof v==='number' ? '<c r="'+ref+'"><v>'+v+'</v></c>' : '<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>';
    }).join('')+'</row>').join('');
    const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
    return zip({
      '[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
      '_rels/.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      'xl/workbook.xml':'<?xml version="1.0"?><workbook xmlns="'+ns+'" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Workout log" sheetId="1" r:id="rId1"/></sheets></workbook>',
      'xl/_rels/workbook.xml.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
      'xl/worksheets/sheet1.xml':'<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="1" width="15" customWidth="1"/><col min="2" max="2" width="28" customWidth="1"/><col min="3" max="7" width="12" customWidth="1"/><col min="8" max="11" width="17" customWidth="1"/></cols><sheetData>'+sheet+'</sheetData><autoFilter ref="A1:K'+rows.length+'"/></worksheet>'
    });
  }
  globalThis.createWorkoutWorkbook=createWorkoutWorkbook;
})();
