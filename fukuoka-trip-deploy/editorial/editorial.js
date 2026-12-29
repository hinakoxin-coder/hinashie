(() => {
  'use strict';
  const list=document.getElementById('edList');
  const status=document.getElementById('edStatus');
  const search=document.getElementById('edSearch');
  const categories=document.getElementById('edCategories');
  const tagBar=document.createElement('div');
  tagBar.className='ed-tag-filter';
  tagBar.setAttribute('role','group');
  tagBar.setAttribute('aria-label','タグで絞り込む');
  categories.after(tagBar);
  let articles=[],category='all',tag='all',tagsById=new Map();
  const el=(name,cls,content)=>{const n=document.createElement(name);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n;};
  const ids=a=>Array.isArray(a.tagIds)?a.tagIds.filter(id=>tagsById.has(id)):[];
  function setPressed(container,key,value){container.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===value)));}
  function render(){
    const q=search.value.trim().toLocaleLowerCase('ja');
    const filtered=articles.filter(a=>{
      const assigned=ids(a).map(id=>tagsById.get(id));
      const terms=[a.title,a.summary,...(a.tags||[]),...assigned.flatMap(t=>[t.label,...(t.aliases||[])])];
      return (category==='all'||a.category===category)&&(tag==='all'||ids(a).includes(tag))&&terms.join(' ').toLocaleLowerCase('ja').includes(q);
    });
    list.replaceChildren();
    for(const a of filtered){
      const card=el('article','ed-card');
      if(a.thumbnail&&typeof a.thumbnail.src==='string'){
        const media=el('a','ed-card-media');
        media.href='editorial-article.html?id='+encodeURIComponent(a.id);
        media.setAttribute('aria-label',a.title+'を読む');
        const img=el('img','ed-card-image');
        img.src=a.thumbnail.src;img.alt=a.thumbnail.alt||a.title;
        img.loading='lazy';img.decoding='async';
        if(a.thumbnail.position)img.style.objectPosition=a.thumbnail.position;
        img.addEventListener('error',()=>{media.classList.add('ed-media-fallback');img.remove();media.textContent='FEATURE';},{once:true});
        media.append(img);card.append(media);
      }
      card.append(el('span','ed-card-tag',a.categoryLabel||a.category));
      if(a.publishedAt){const published=el('time','ed-card-date',a.publishedAt.replaceAll('-','.'));published.dateTime=a.publishedAt;card.append(published);}
      card.append(el('h2','',a.title));
      card.append(el('p','ed-card-summary',a.summary||''));
      const chips=el('div','ed-card-tags');
      for(const id of ids(a)){
        const t=tagsById.get(id),b=el('button','ed-tag-chip',t.label);
        b.type='button';b.title=t.label+'で絞り込む';b.setAttribute('aria-label',t.label+'で絞り込む');
        b.addEventListener('click',()=>{tag=id;renderTags();render();});
        chips.append(b);
      }
      if(chips.childElementCount)card.append(chips);
      const link=el('a','ed-card-link','記事を読む →');
      link.href='editorial-article.html?id='+encodeURIComponent(a.id);
      card.append(link);list.append(card);
    }
    status.textContent=filtered.length?filtered.length+'件の記事':(articles.length?'条件に一致する記事はありません。':'記事は準備中です。公開後、ここに表示されます。');
  }
  function renderTags(){
    tagBar.replaceChildren();
    const used=[...new Set(articles.flatMap(ids))];
    if(!used.length){tagBar.hidden=true;return;}
    tagBar.hidden=false;
    tagBar.append(el('span','ed-tag-label','タグ'));
    for(const id of ['all',...used]){
      const t=tagsById.get(id),b=el('button','ed-tag-chip',id==='all'?'すべてのタグ':t.label);
      b.type='button';b.dataset.tag=id;b.setAttribute('aria-pressed',String(tag===id));
      b.addEventListener('click',()=>{tag=id;renderTags();render();});
      tagBar.append(b);
    }
  }
  async function getJson(url){const response=await fetch(url,{cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);return response.json();}
  async function init(){
    try{
      const [data,taxonomy]=await Promise.all([getJson('editorial/articles.json?v=20261230-2'),getJson('content-tags.json')]);
      if(data.schemaVersion!==1||!Array.isArray(data.articles)||!Array.isArray(data.categories)||taxonomy.schemaVersion!==1||!Array.isArray(taxonomy.tags))throw Error('Unsupported catalog');
      tagsById=new Map(taxonomy.tags.filter(t=>typeof t.id==='string'&&typeof t.label==='string').map(t=>[t.id,t]));
      articles=data.articles.filter(a=>typeof a.id==='string'&&typeof a.title==='string'&&typeof a.category==='string').sort((a,b)=>(b.publishedAt||'').localeCompare(a.publishedAt||''));
      for(const item of [{id:'all',label:'すべて'},...data.categories]){
        const button=el('button','ed-chip',item.label);
        button.type='button';button.dataset.category=item.id;
        button.setAttribute('aria-pressed',String(item.id===category));
        button.addEventListener('click',()=>{category=item.id;setPressed(categories,'category',category);render();});
        categories.append(button);
      }
      const requestedTag=new URLSearchParams(location.search).get('tag');
      if(requestedTag&&articles.some(a=>ids(a).includes(requestedTag)))tag=requestedTag;
      search.addEventListener('input',render);renderTags();render();
    }catch(e){status.textContent='記事一覧を読み込めませんでした。時間をおいて再度お試しください。';}
  }
  init();
})();
