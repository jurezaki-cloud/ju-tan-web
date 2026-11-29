// Non-delivering production checks: no valid payload, token, browser JS or Ads call.
import assert from "node:assert/strict";
const checks = [
  ["unsupported-content-type", {method:"POST",headers:{"content-type":"text/plain"},body:""},415],
  ["invalid-empty-json", {method:"POST",headers:{"content-type":"application/json"},body:"{}"},400],
];
const results=[];
for (const [name,init,expected] of checks) {
 const response=await fetch("https://ju-tan.com/api/contact",{...init,redirect:"error",signal:AbortSignal.timeout(15000)});
 const body=await response.json();
 assert.equal(response.status,expected,name);
 assert.equal(body.success,false,name);
 assert.equal(body.conversionId,undefined,name);
 assert.match(response.headers.get("cache-control")??"",/no-store/,name);
 results.push({name,status:response.status,success:body.success,conversionIdAbsent:true,noStore:true});
}
console.log(JSON.stringify({checkedAt:new Date().toISOString(),results},null,2));

