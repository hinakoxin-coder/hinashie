(() => {
  'use strict';
  const list = document.getElementById('edList');
  const status = document.getElementById('edStatus');
  const search = document.getElementById('edSearch');
  const categories = document.getElementById('edCategories');
  let articles = [], category = 'all';
  const el = (tag, className, text) => { const n = document.createElement(tag); if(className)n.className=className; if(text!==undefined)n.textContent=text; return n; };
  function render(){
    const q=search.value.trim().toLocaleLowerCase('ja');
    const filtered=articles.filter(a=>(category==='all'||a.category===category)&&[a.title,a.summary,...(a.tags||[])].join(' ').toLocaleLowerCase('ja').includes(q));
    list.replaceChildren();
    for(const a of filtered){
      const card=el('article','ed-card');
      const tag=el('span','ed-card-tag',a.categoryLabel||a.category);card.append(tag);
      const title=el('h2','',a.title);card.append(title);
      card.append(el('p','ed-card-summary',a.summary||''));
      const link=el('a','ed-card-link','記事を読む →');
      link.href='editorial-article.html?id='+encodeURIComponent(a.id);
      card.append(link);list.append(card);
    }
    status.textContent=filtered.length?`${filtered.length}件の記事`:(articles.length?'条件に一致する記事はありません。':'記事は準備中です。公開後、ここに表示されます。');
  }
  async function init(){
    try{
      const response=await fetch('editorial/articles.json',{cache:'no-cache'});
      if(!response.ok)throw new Error('HTTP '+response.status);
      const data=await response.json();
      if(data.schemaVersion!==1||!Array.isArray(data.articles)||!Array.isArray(data.categories))throw new Error('Unsupported catalog');
      articles=data.articles.filter(a=>typeof a.id==='string'&&typeof a.title==='string'&&typeof a.category==='string');
      const options=[{id:'all',label:'すべて'},...data.categories];
      for(const item of options){
        const button=el('button','ed-chip',item.label);
        button.type='button';button.dataset.category=item.id;
        button.setAttribute('aria-pressed',String(item.id===category));
        button.addEventListener('click',()=>{category=item.id;categories.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));render();});
        categories.append(button);
      }
      search.addEventListener('input',render);render();
    }catch(e){status.textContent='記事一覧を読み込めませんでした。時間をおいて再度お試しください。';}
  }
  init();
})();