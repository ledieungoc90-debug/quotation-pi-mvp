import{saveCompany,savePayment}from"@/modules/settings/service";import{saveProduct}from"@/modules/products/service";
saveCompany({company:"E2E Trading Co., Ltd.",address:"Guangzhou, China",phone:"+86 20 1234"});try{saveProduct({code:"E2E-001",nameEn:"Test Organizer",unit:"PCS"});}catch{}savePayment({label:"E2E T/T",body:"T/T, 30% in advance and 70% before shipment."});
