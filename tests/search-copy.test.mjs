import test from "node:test";
import assert from "node:assert/strict";
import { articleSearchCopy, topicSearchCopy } from "../src/lib/search-copy.ts";
test("historical metadata and direct author metadata preserve fallback precedence", ()=>{
 const post={id:"2026-12-22_solar-system_hera-orbiting-boulders",data:{title:"Visible",excerpt:"Complete visible summary."}};
 const historical=articleSearchCopy(post);
 assert.match(historical.title,/ESA/);
 assert.match(historical.description,/uncertain/);
 assert.equal(articleSearchCopy({...post,data:{...post.data,searchTitle:"Authored",searchDescription:"Author-supplied description."}}).title,"Authored");
 assert.deepEqual(articleSearchCopy({id:"future",data:post.data}),{title:"Visible",description:"Complete visible summary."});
});
test("all eleven topic hubs use distinct descriptive metadata", ()=>{
 assert.equal(Object.keys(topicSearchCopy).length,11);
 assert.equal(new Set(Object.values(topicSearchCopy).map(x=>x.title)).size,11);
 assert.equal(new Set(Object.values(topicSearchCopy).map(x=>x.description)).size,11);
});
