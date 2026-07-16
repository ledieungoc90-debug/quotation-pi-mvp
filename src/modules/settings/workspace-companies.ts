import { listProducts } from "@/modules/products/service";
import {
  getCompanyProfile,
  listCompanyProfiles,
  renameCompanyInternalName,
  saveIncompleteCompanyProfile,
  setDefaultCompany,
  type CompanyProfileRow,
} from "./company-service";

export type ProductRow = {
  id: string;
  code: string;
  [key: string]: unknown;
};

export function isCompanyComplete(company:CompanyProfileRow){
  return Boolean(company.company.trim()&&company.address.trim()&&company.phone.trim());
}

export function ensureWorkspaceCompanies(){
  const profiles=listCompanyProfiles(true);
  let viwan=profiles.find((company)=>company.internal_name==="维万");
  if(!viwan){
    const candidates=profiles.filter((company)=>company.internal_name!=="Panvetor");
    const legacy=candidates.find((company)=>company.is_default)??candidates[0];
    const id=legacy
      ? renameCompanyInternalName(legacy.id,"维万")
      : saveIncompleteCompanyProfile({internalName:"维万",company:"维万"});
    viwan=getCompanyProfile(id)!;
  }
  let panvetor=listCompanyProfiles(true).find((company)=>company.internal_name==="Panvetor");
  if(!panvetor){
    const id=saveIncompleteCompanyProfile({internalName:"Panvetor",company:"Panvetor"});
    panvetor=getCompanyProfile(id)!;
  }
  setDefaultCompany(viwan.id);
  return{viwanId:viwan.id,panvetorId:panvetor.id};
}

export function listWorkspaceProducts(_companyId:string){
  return listProducts() as ProductRow[];
}
