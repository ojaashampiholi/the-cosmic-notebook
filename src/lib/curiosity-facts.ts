import facts from "../data/curiosity-facts.json" with { type: "json" };
import { parseTopics, type NotebookPost } from "./posts.ts";

export function dailyCuriosityFact(current:NotebookPost,posts:NotebookPost[],exclude: string[] = [],now = new Date()) {
  const topics=parseTopics(current.data.topic);
  const byId=new Map(posts.map(post=>[post.id,post]));
  const eligible=facts.flatMap(fact=>{
    const note=byId.get(fact.slug);
    if(!note || note.id===current.id || exclude.includes(note.id) || !note.data.sources.length) return [];
    const source=note.data.sources[fact.sourceIndex ?? 0];
    if(!source) return [];
    const same=parseTopics(note.data.topic).filter(topic=>topics.includes(topic));
    return same.length ? [{text:fact.text,note,source,primary:same.includes(topics[0]??"")}] : [];
  });
  const primary=eligible.filter(fact=>fact.primary);
  const pool=primary.length?primary:eligible;
  if(!pool.length)return undefined;
  // Stable for an article and the local publication day; rebuilt alongside the daily note.
  const day=now.toLocaleDateString("en-CA",{timeZone:"Asia/Kolkata"});
  const salt=[...current.id].reduce((acc,char)=>(acc*31+char.charCodeAt(0))>>>0,0);
  const dayNumber=Math.floor(Date.parse(day+"T00:00:00Z")/86400000);
  return pool[(salt+dayNumber)%pool.length];
}
