/* محوّل Markdown محلي محدود وآمن: يعرض HTML النصي ك نص، ويسمح بروابط http/https فقط. */
(function(){
  'use strict';
  function esc(value){
    return String(value==null?'':value).replace(/[&<>"']/g,function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function inline(value){
    var links=[];
    var text=String(value==null?'':value).replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,function(_m,label,url){
      var token='LINKTOKEN'+links.length+'END';
      links.push({token:token,html:'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>'});
      return token;
    });
    text=esc(text);
    text=text.replace(/`([^`]+)`/g,'<code>$1</code>');
    text=text.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
    text=text.replace(/\*([^*]+)\*/g,'<em>$1</em>');
    links.forEach(function(item){text=text.replace(item.token,item.html)});
    return text;
  }
  function cells(row){
    return String(row==null?'':row).trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(function(c){return c.trim()});
  }
  function isSeparator(row){
    var cs=cells(row);
    if(!cs.length)return false;
    return cs.every(function(c){return /^:?-{3,}:?$/.test(c)});
  }
  function table(rows){
    var head=cells(rows[0]);
    var body=rows.slice(2).map(cells).filter(function(r){return r.join('')!==''});
    var html='<div class="table-wrap"><table><thead><tr>'+head.map(function(c){return '<th>'+inline(c)+'</th>'}).join('')+'</tr></thead>';
    if(body.length){
      html+='<tbody>'+body.map(function(r){
        return '<tr>'+r.map(function(c){return '<td>'+inline(c)+'</td>'}).join('')+'</tr>';
      }).join('')+'</tbody>';
    }
    return html+'</table></div>';
  }
  window.md=function(source){
    var lines=String(source==null?'':source).replace(/\r\n?/g,'\n').split('\n');
    var out=[],para=[],list=[],listType='',quote=[];
    function p(){if(para.length){out.push('<p>'+inline(para.join(' '))+'</p>');para=[]}}
    function l(){if(list.length){out.push('<'+listType+'>'+list.map(function(x){return '<li>'+inline(x)+'</li>'}).join('')+'</'+listType+'>');list=[];listType=''}}
    function q(){if(quote.length){out.push('<blockquote><p>'+inline(quote.join(' '))+'</p></blockquote>');quote=[]}}
    function all(){p();l();q()}
    for(var i=0;i<lines.length;i++){
      var s=lines[i].trim(),h=/^(#{1,3})\s+(.+)$/.exec(s),u=/^[-*]\s+(.+)$/.exec(s),o=/^\d+[.)]\s+(.+)$/.exec(s),b=/^>\s?(.*)$/.exec(s);
      if(!s){all();continue}
      if(/^\|/.test(s)&&i+1<lines.length&&isSeparator(lines[i+1])){
        all();
        var rows=[s],j=i+1;
        while(j<lines.length&&/^\|/.test(lines[j].trim())){rows.push(lines[j].trim());j++}
        out.push(table(rows));
        i=j-1;
        continue;
      }
      if(h){all();var n=h[1].length;out.push('<h'+n+'>'+inline(h[2])+'</h'+n+'>');continue}
      if(/^---+$/.test(s)){all();out.push('<hr>');continue}
      if(b){p();l();quote.push(b[1]);continue}
      if(u||o){p();q();var nt=u?'ul':'ol';if(listType&&listType!==nt)l();listType=nt;list.push((u||o)[1]);continue}
      l();q();para.push(s);
    }
    all();return out.join('\n');
  };
})();
