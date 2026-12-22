import test from "node:test";
import assert from "node:assert/strict";
import { archiveSlice, pageCount, paginationItems, newestFirst } from "../src/lib/archive.ts";

test("static archive partitions every note without omissions or duplication",()=>{
 const notes=Array.from({length:117},(_,i)=>i);
 assert.equal(pageCount(notes.length),4);
 const slices=Array.from({length:pageCount(notes.length)},(_,i)=>archiveSlice(notes,i+1));
 assert.deepEqual(slices.map(s=>s.length),[30,30,30,27]);
 assert.deepEqual(slices.flat(),notes);
 assert.equal(pageCount(120),4);assert.equal(pageCount(121),5);assert.equal(pageCount(0),1);
});
test("pagination retains beginning, end and adjacent pages",()=>{
 assert.deepEqual(paginationItems(4,2),[1,2,3,4]);
 assert.deepEqual(paginationItems(12,5),[1,"ellipsis",4,5,6,"ellipsis",12]);
 assert.deepEqual(paginationItems(12,1),[1,2,"ellipsis",12]);
});
test("stable chronological ordering handles same-date notes",()=>{
 const rows=[{id:"z",data:{date:new Date("2026-02-02")}},{id:"b",data:{date:new Date("2026-03-03")}},{id:"a",data:{date:new Date("2026-03-03")}}];
 assert.deepEqual(newestFirst(rows).map(r=>r.id),["a","b","z"]);
});
