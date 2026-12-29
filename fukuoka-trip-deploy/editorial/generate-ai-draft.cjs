#!/usr/bin/env node
'use strict';
// Server-side AI draft creation. No secrets or unreviewed output are published.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const topic=String(process.env.ARTICLE_TOPIC||'').trim();
const apiKey=process.env.OPENAI_API_KEY;
const model=process.env.EDITORIAL_AI_MODEL||'gpt-4.1-mini';
if(!topic||topic.length>240)throw Error('ARTICLE_TOPIC is required (1-240 chars)');
if(!apiKey)throw Error('OPENAI_API_KEY secret is required');
const catalog=JSON.parse(fs.readFileSync(path.join(root,'editorial/articles.json'),'utf8'));
const taxonomy=JSON.parse(fs.readFileSync(path.join(root,'content-tags.json'),'utf8'));
const out=path.resolve(process.env.ARTICLE_DRAFT_OUTPUT||path.join(__dirname,'ai-draft.json'));
const prompt=[
 'You are an editorial assistant for 初星学園プロデューサー手帳. Write Japanese.',
 'Topic: '+topic,
 'Return a JSON object with keys article and researchNotes.',
 'article keys: id,title,summary,category,categoryLabel,publishedAt,tagIds,body,sources.',
 'Only use existing category IDs and tag IDs. Valid categories: '+JSON.stringify(catalog.categories),
 'Valid tags: '+JSON.stringify(taxonomy.tags.map(t=>({id:t.id,label:t.label}))),
 'sources is an array of objects with label,url,kind,verification,accessedAt,note.',
 'Do not fabricate citations, URLs, dates, quotes, age or biographical claims.',
 'No web tools are available in this generation step. Any unverified sources must be omitted; put claims needing verification in researchNotes.',
 'Set sources to [] unless a source is verifiable from provided context. Never mark sources verified.',
 'Write a useful structured article draft, explicitly flag uncertain statements in the body.',
 'Use an ASCII lowercase kebab-case article ID, distinct from: '+catalog.articles.map(a=>a.id).join(', '),
 'Do not include review approval. This is a draft, not a publication.'
].join('\n');
(async()=>{
 const response=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},body:JSON.stringify({model,input:prompt,text:{format:{type:'json_schema',name:'editorial_draft',strict:true,schema:{type:'object',additionalProperties:false,required:['article','researchNotes'],properties:{article:{type:'object',additionalProperties:false,required:['id','title','summary','category','categoryLabel','publishedAt','tagIds','body','sources'],properties:{id:{type:'string'},title:{type:'string'},summary:{type:'string'},category:{type:'string'},categoryLabel:{type:'string'},publishedAt:{type:'string'},tagIds:{type:'array',items:{type:'string'}},body:{type:'string'},sources:{type:'array',items:{type:'object',additionalProperties:false,required:['label','url','kind','verification','accessedAt','note'],properties:{label:{type:'string'},url:{type:'string'},kind:{type:'string'},verification:{type:'string'},accessedAt:{type:'string'},note:{type:'string'}}}}}},researchNotes:{type:'array',items:{type:'string'}}}}}}})});
 if(!response.ok)throw Error('AI API failed: HTTP '+response.status);
 const data=await response.json();
 const output=data.output?.flatMap(x=>x.content||[]).find(x=>x.type==='output_text')?.text;
 if(!output)throw Error('No AI text output');
 const parsed=JSON.parse(output);
 const article=parsed.article;
 if(!article||!/^[a-z0-9-]{1,100}$/.test(article.id)||!article.body||!article.title)throw Error('Invalid draft');
 if(!catalog.categories.some(c=>c.id===article.category))throw Error('Unknown category');
 if(!Array.isArray(article.tagIds)||!article.tagIds.every(id=>taxonomy.tags.some(t=>t.id===id)))throw Error('Unknown tags');
 // AI output is never trusted to claim that any citation was verified.
 article.sources=[];
 const draft={review:{approved:false,reviewer:'',reviewedAt:''},article,researchNotes:parsed.researchNotes};
 fs.mkdirSync(path.dirname(out),{recursive:true});
 fs.writeFileSync(out,JSON.stringify(draft,null,2)+'\n',{flag:'wx',mode:0o600});
 console.log('Unapproved AI draft created:',out);
})().catch(e=>{console.error(e.message);process.exitCode=1;});
