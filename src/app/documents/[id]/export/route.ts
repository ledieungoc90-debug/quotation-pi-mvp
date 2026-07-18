import { NextResponse } from "next/server";
import { exportDocument } from "@/modules/documents/export/service";
import { currentUser } from "@/modules/auth/session";
import { hasPermission } from "@/modules/auth/permissions";

export async function POST(_:Request,{params}:{params:Promise<{id:string}>}){
  const user=await currentUser();
  if(!user)return NextResponse.json({error:"请先登录"},{status:401});
  if(!hasPermission(user,"DOCUMENTS_EXPORT"))return NextResponse.json({error:"没有正式导出权限"},{status:403});
  try{const {id}=await params;const v=await exportDocument(id);return NextResponse.json(v);}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Export failed",issues:(e as any).issues??[]},{status:400});}
}
