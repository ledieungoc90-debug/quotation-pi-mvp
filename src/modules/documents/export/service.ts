import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { migrate, sqlite } from "@/db/client";
import { createPrivateStorage } from "@/lib/storage";
import { getDocument } from "../service";
import { validateForExport, validatePresetLinkage } from "../validation";
import { getCompanyPresetBundle } from "@/modules/settings/company-service";
import { renderExcel } from "./excel";
import { renderPdf } from "./pdf";

const storage=createPrivateStorage(resolve(/* turbopackIgnore: true */ process.env.PRIVATE_STORAGE_DIR??"./data/files"));
export async function exportDocument(id:string){
  migrate();
  const d=getDocument(id);
  if(!d)throw new Error("Document not found");
  const issues=validateForExport(d.snapshot);
  if(d.snapshot.sourceCompanyId){try{issues.push(...validatePresetLinkage(d.snapshot,getCompanyPresetBundle(d.snapshot.sourceCompanyId)))}catch{issues.push({field:"seller",message:"所选公司主体不存在"})}}
  if(issues.length)throw Object.assign(new Error("Document is incomplete"),{issues});

  const [excel,pdf]=await Promise.all([renderExcel(d.snapshot),renderPdf(d.snapshot)]);
  const exportId=randomUUID();
  const now=new Date().toISOString();
  const reservation=sqlite.transaction(()=>{
    const row=sqlite.prepare("SELECT COALESCE(MAX(version),0) value FROM document_versions WHERE document_id=?").get(id) as {value:number};
    const version=row.value+1;
    const stem=`documents/${id}/v${version}-${exportId}`;
    const excelKey=`${stem}.xlsx`,pdfKey=`${stem}.pdf`;
    sqlite.prepare("INSERT INTO document_versions (id,document_id,version,snapshot_json,excel_key,pdf_key,created_at) VALUES (?,?,?,?,?,?,?)").run(exportId,id,version,JSON.stringify(d.snapshot),excelKey,pdfKey,now);
    return{version,excelKey,pdfKey};
  })();

  try{
    await storage.put(reservation.excelKey,excel);
    await storage.put(reservation.pdfKey,pdf);
    sqlite.prepare("UPDATE documents SET status='EXPORTED',updated_at=? WHERE id=?").run(now,id);
    return reservation;
  }catch(e){
    await storage.delete(reservation.excelKey);
    await storage.delete(reservation.pdfKey);
    sqlite.prepare("DELETE FROM document_versions WHERE id=?").run(exportId);
    throw e;
  }
}
export function listVersions(id:string){migrate();return sqlite.prepare("SELECT version,excel_key,pdf_key,created_at FROM document_versions WHERE document_id=? ORDER BY version DESC").all(id) as Array<{version:number;excel_key:string;pdf_key:string;created_at:string}>;}
export async function readVersionFile(id:string,version:number,format:"xlsx"|"pdf"){migrate();const row=sqlite.prepare("SELECT excel_key,pdf_key FROM document_versions WHERE document_id=? AND version=?").get(id,version) as {excel_key:string;pdf_key:string}|undefined;if(!row)throw new Error("Version not found");return storage.read(format==="xlsx"?row.excel_key:row.pdf_key);}
