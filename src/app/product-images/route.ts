import { NextResponse } from "next/server";
import { createPrivateStorage } from "@/lib/storage";
import { resolve, extname } from "node:path";
import { requireUser } from "@/modules/auth/session";

export async function GET(request:Request){await requireUser();const key=new URL(request.url).searchParams.get("key");if(!key||!key.startsWith("products/"))return new NextResponse("Not found",{status:404});try{const storage=createPrivateStorage(resolve(/* turbopackIgnore: true */ process.env.PRIVATE_STORAGE_DIR??"./data/files"));const bytes=await storage.read(key);const contentType:Record<string,string>={".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".webp":"image/webp"};return new NextResponse(new Uint8Array(bytes),{headers:{"Content-Type":contentType[extname(key).toLowerCase()]??"application/octet-stream","Cache-Control":"private, max-age=3600"}});}catch{return new NextResponse("Not found",{status:404});}}
