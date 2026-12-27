/* Shared cast account registry. Keep X account IDs here for site features and scheduled updates. */
window.HATSUBOSHI_CAST = Object.freeze([
  {id:'aoi',name:'長月あおい',xHandle:'aoi___nagatsuki'},
  {id:'nao',name:'小鹿なお',xHandle:'ojikanao0809'},
  {id:'hikaru',name:'飯田ヒカル',xHandle:'Iida_Hikaru_828'},
  {id:'reina',name:'川村玲奈',xHandle:'reina_kawamura6'},
  {id:'yuri',name:'薄井友里',xHandle:'yuri_usui0515'},
  {id:'kana',name:'花岩香奈',xHandle:'kana_hanaiwa'},
  {id:'miya',name:'湊みや',xHandle:'miya_minato1216'},
  {id:'mao',name:'伊藤舞音',xHandle:'mao_ito05'},
  {id:'ayane',name:'松田彩音',xHandle:'Matsuda_Ayane7'},
  {id:'tsumugi',name:'七瀬つむぎ',xHandle:'tsumugi_nanase'},
  {id:'mashiro',name:'陽高真白',xHandle:'hitaka_mashiro'},
  {id:'non',name:'春咲暖',xHandle:'Harusaki_non'},
  {id:'yukari',name:'天音ゆかり',xHandle:'yukari_amane_'},
  {id:'sayaka',name:'安倍彩野夏',xHandle:'abe_sayaka88'},
  {id:'kazuki',name:'浅見香月',xHandle:'kzk_asami_0105'},
  {id:'ayaka',name:'村田綾香',xHandle:'ayaka_M37'}
].map(person=>Object.freeze({...person,xUrl:`https://x.com/${person.xHandle}`})));
window.HATSUBOSHI_OFFICIAL = Object.freeze({name:'学園アイドルマスター公式',xHandle:'gkmas_official',xUrl:'https://x.com/gkmas_official'});
