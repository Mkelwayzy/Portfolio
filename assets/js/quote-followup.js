(function(){var y=document.getElementById("fu");if(!y)return;var j=y.getAttribute("data-ui")==="en",c=j?{client:"Client name",me:"Your name",project:"Project name",price:"Quote price",cur:"Currency",tone:"Tone",tones:["Formal","Friendly"],rh:"Your messages",copy:"Copy",copied:"Copied",fromSaved:"Start from a saved quote",days:["After 2 days","After 5 days","After 10 days","Polite close"],tip:"Tip: send one message per stage and wait for a reply. The tool only copies text, you send it yourself.",sample:"the project",cl:"there"}:{client:"\u0627\u0633\u0645 \u0627\u0644\u0639\u0645\u064A\u0644",me:"\u0627\u0633\u0645\u0643",project:"\u0627\u0633\u0645 \u0627\u0644\u0645\u0634\u0631\u0648\u0639",price:"\u0633\u0639\u0631 \u0627\u0644\u0639\u0631\u0636",cur:"\u0627\u0644\u0639\u0645\u0644\u0629",tone:"\u0627\u0644\u0646\u0628\u0631\u0629",tones:["\u0631\u0633\u0645\u064A\u0629","\u0648\u062F\u064A\u0629"],rh:"\u0631\u0633\u0627\u0626\u0644\u0643",copy:"\u0646\u0633\u062E",copied:"\u062A\u0645 \u0627\u0644\u0646\u0633\u062E",fromSaved:"\u0627\u0628\u062F\u0623 \u0645\u0646 \u0639\u0631\u0636 \u0645\u062D\u0641\u0648\u0638",days:["\u0628\u0639\u062F \u064A\u0648\u0645\u064A\u0646","\u0628\u0639\u062F 5 \u0623\u064A\u0627\u0645","\u0628\u0639\u062F 10 \u0623\u064A\u0627\u0645","\u0625\u063A\u0644\u0627\u0642 \u0644\u0628\u0642"],tip:"\u0646\u0635\u064A\u062D\u0629: \u0623\u0631\u0633\u0644 \u0631\u0633\u0627\u0644\u0629 \u0648\u0627\u062D\u062F\u0629 \u0644\u0643\u0644 \u0645\u0631\u062D\u0644\u0629 \u0648\u0627\u0646\u062A\u0638\u0631 \u0627\u0644\u0631\u062F. \u0627\u0644\u0623\u062F\u0627\u0629 \u062A\u0646\u0633\u062E \u0627\u0644\u0646\u0635 \u0641\u0642\u0637 \u0648\u0623\u0646\u062A \u0645\u0646 \u064A\u0631\u0633\u0644.",sample:"\u0627\u0644\u0645\u0634\u0631\u0648\u0639",cl:""},a={client:"",me:"",project:"",price:"",cur:"USD",tone:0};function o(e,t,n){var i=document.createElement(e);return t&&(i.className=t),n!=null&&(i.textContent=n),i}function E(e){var t=parseFloat(String(e).replace(",","."));return isFinite(t)&&t>0?t.toLocaleString("en-US",{maximumFractionDigits:2}):""}function A(){var e=a.client.trim(),t=a.me.trim(),n=a.project.trim(),i=E(a.price),r=(a.cur||"").trim(),h=i?i+" "+r:"",l=n||c.sample,u=a.tone===1,g=t?`
`+t:"";if(j){var v=u?"Hi "+(e||"there")+",":"Dear "+(e||"Sir/Madam")+",",S=h?" ("+h+")":"";return[v+`

I hope you're doing well. I wanted to follow up on the quote I sent for `+l+S+". Did you get a chance to look at it? I'm happy to answer any question."+(u?`

Thanks!`:`

Best regards,`)+g,v+`

Just a gentle reminder about the quote for `+l+S+". If something needs adjusting, such as scope, timing or budget, tell me and I'll see what I can do. If it's easier, we can talk for 10 minutes."+(u?`

Thanks!`:`

Best regards,`)+g,v+`

I'm checking in one more time on `+l+S+". I'm planning my schedule for the coming weeks and want to know if I should keep a slot for you. A quick yes, no or not now helps a lot."+(u?`

Thanks!`:`

Best regards,`)+g,v+`

I haven't heard back, so I'll assume the timing isn't right for `+l+" and I'll close the quote for now. If things change, message me anytime and we'll pick it up. Wishing you all the best with it."+(u?`

Take care!`:`

Kind regards,`)+g]}var d=u?"\u0623\u0647\u0644\u0627\u064B "+(e||"")+"\u060C":"\u0627\u0644\u0633\u0644\u0627\u0645 \u0639\u0644\u064A\u0643\u0645 "+(e?"\u0623\u0633\u062A\u0627\u0630/\u0629 "+e:"")+"\u060C",w=h?" ("+h+")":"",I=u?`

\u062A\u0633\u0644\u0645!`:`

\u0645\u0639 \u062E\u0627\u0644\u0635 \u0627\u0644\u062A\u062D\u064A\u0629\u060C`;return d=d.replace(/\s+،/,"\u060C"),[d+`

\u0623\u062A\u0645\u0646\u0649 \u062A\u0643\u0648\u0646 \u0628\u062E\u064A\u0631. \u062D\u0628\u064A\u062A \u0623\u062A\u0627\u0628\u0639 \u0645\u0639\u0627\u0643 \u0628\u062E\u0635\u0648\u0635 \u0639\u0631\u0636 \u0627\u0644\u0633\u0639\u0631 \u0627\u0644\u0644\u064A \u0628\u0639\u062A\u0647\u0648\u0644\u0643 \u0639\u0646 `+l+w+". \u0647\u0644 \u0642\u062F\u0631\u062A \u062A\u0634\u0648\u0641\u0647\u061F \u0648\u0623\u0646\u0627 \u062C\u0627\u0647\u0632 \u0644\u0623\u064A \u0633\u0624\u0627\u0644."+I+(t?`
`+t:""),d+`

\u062A\u0630\u0643\u064A\u0631 \u0628\u0633\u064A\u0637 \u0628\u0639\u0631\u0636 \u0633\u0639\u0631 `+l+w+". \u0644\u0648 \u0641\u064A \u0623\u064A \u062D\u0627\u062C\u0629 \u0645\u062D\u062A\u0627\u062C\u0629 \u062A\u062A\u0639\u062F\u0644\u060C \u0632\u064A \u0627\u0644\u0646\u0637\u0627\u0642 \u0623\u0648 \u0627\u0644\u0645\u0648\u0639\u062F \u0623\u0648 \u0627\u0644\u0645\u064A\u0632\u0627\u0646\u064A\u0629\u060C \u0642\u0648\u0644\u0651\u064A \u0648\u0623\u0634\u0648\u0641 \u0625\u064A\u0647 \u0627\u0644\u0645\u0645\u0643\u0646. \u0648\u0644\u0648 \u0623\u0633\u0647\u0644 \u0646\u062A\u0643\u0644\u0645 \u0639\u0634\u0631 \u062F\u0642\u0627\u064A\u0642\u060C \u0623\u0646\u0627 \u0645\u0648\u062C\u0648\u062F."+I+(t?`
`+t:""),d+`

\u0628\u0627\u0637\u0645\u0651\u0646 \u0639\u0644\u064A\u0643 \u0645\u0631\u0629 \u0623\u062E\u064A\u0631\u0629 \u0628\u062E\u0635\u0648\u0635 `+l+w+". \u0628\u0646\u0638\u0651\u0645 \u062C\u062F\u0648\u0644\u064A \u0644\u0644\u0623\u0633\u0627\u0628\u064A\u0639 \u0627\u0644\u062C\u0627\u064A\u0629 \u0648\u0639\u0627\u064A\u0632 \u0623\u0639\u0631\u0641 \u0644\u0648 \u0623\u062D\u062C\u0632 \u0644\u0643 \u0645\u0643\u0627\u0646. \u0643\u0644\u0645\u0629 \u0633\u0631\u064A\u0639\u0629\u060C \u0622\u0647 \u0623\u0648 \u0644\u0623 \u0623\u0648 \u0645\u0634 \u062F\u0644\u0648\u0642\u062A\u064A\u060C \u0647\u062A\u0641\u064A\u062F\u0646\u064A \u062C\u062F\u0627\u064B."+I+(t?`
`+t:""),d+`

\u0644\u0633\u0647 \u0645\u0627\u0648\u0635\u0644\u0646\u064A\u0634 \u0631\u062F\u060C \u0641\u0647\u0641\u062A\u0631\u0636 \u0625\u0646 \u0627\u0644\u062A\u0648\u0642\u064A\u062A \u0645\u0634 \u0645\u0646\u0627\u0633\u0628 \u0628\u062E\u0635\u0648\u0635 `+l+" \u0648\u0647\u0642\u0641\u0644 \u0627\u0644\u0639\u0631\u0636 \u0645\u0624\u0642\u062A\u0627\u064B. \u0644\u0648 \u0627\u0644\u0638\u0631\u0648\u0641 \u0627\u062A\u063A\u064A\u0631\u062A \u0643\u0644\u0645\u0646\u064A \u0641\u064A \u0623\u064A \u0648\u0642\u062A \u0648\u0646\u0643\u0645\u0644 \u0645\u0646 \u0639\u0646\u062F \u0645\u0627 \u0648\u0642\u0641\u0646\u0627. \u0628\u062A\u0645\u0646\u0627\u0644\u0643 \u0627\u0644\u062A\u0648\u0641\u064A\u0642."+(u?`

\u062A\u0633\u0644\u0645!`:`

\u0645\u0639 \u062E\u0627\u0644\u0635 \u0627\u0644\u062A\u0642\u062F\u064A\u0631\u060C`)+(t?`
`+t:"")]}var p=o("div","pc-c"),b=o("div"),s={};function T(e,t,n){var i=o("label","ql-f");i.appendChild(o("span","",e));var r=o("input");return r.type=n,n==="number"&&(r.setAttribute("inputmode","decimal"),r.step="any",r.min="0"),r.value=a[t],r.maxLength=60,r.oninput=function(){a[t]=r.value,f()},s[t]=r,i.appendChild(r),i}function B(e,t){var n=function(){t.textContent=c.copied,setTimeout(function(){t.textContent=c.copy},1500)};if(navigator.clipboard)navigator.clipboard.writeText(e).then(n,n);else{var i=o("textarea");i.value=e,document.body.appendChild(i),i.select();try{document.execCommand("copy")}catch{}i.remove(),n()}}function f(){b.textContent="",A().forEach(function(e,t){var n=o("div","fu-m");n.appendChild(o("h3","",c.days[t]));var i=o("pre","",e);i.setAttribute("dir","auto"),n.appendChild(i);var r=o("button","pc-t",c.copy);r.type="button",r.onclick=function(){B(i.textContent,r)},n.appendChild(r),b.appendChild(n)})}var x=o("div","mg-in");[["client","text"],["me","text"],["project","text"],["price","number"],["cur","text"]].forEach(function(e){x.appendChild(T(c[e[0]],e[0],e[1]))}),p.appendChild(x);var m=[];try{m=JSON.parse(localStorage.getItem("mk-pricing-quotes-v1")||"[]")}catch{}if(m=m.filter(function(e){return e&&(e.client||e.project)&&e.price}).slice(0,4),m.length){p.appendChild(o("h2","",c.fromSaved));var k=o("div","fu-q");m.forEach(function(e){var t=o("button","pc-t",(e.project||e.client)+" \xB7 "+e.price);t.type="button",t.onclick=function(){a.client=e.client||"",a.project=e.project||"";var n=String(e.price).match(/\d[\d,.]*/g)||[];n.length&&(a.price=String(parseFloat(n[0].replace(/,/g,""))));var i=String(e.price).match(/USD|EGP|EUR|SAR|AED|GBP|ج\.م|جنيه|دولار|ريال/);i&&(a.cur=i[0]),Object.keys(s).forEach(function(r){s[r].value=a[r]}),f()},k.appendChild(t)}),p.appendChild(k)}p.appendChild(o("h2","",c.tone));var C=o("div","pc-seg");c.tones.forEach(function(e,t){var n=o("button","",e);n.type="button",n.setAttribute("aria-pressed",t===a.tone?"true":"false"),n.onclick=function(){a.tone=t,[].forEach.call(C.children,function(i,r){i.setAttribute("aria-pressed",r===t?"true":"false")}),f()},C.appendChild(n)}),p.appendChild(C),p.appendChild(o("p","pc-pn",c.tip)),p.appendChild(o("h2","",c.rh)),p.appendChild(b),y.appendChild(p),f(),window.BZP&&BZP.takeData&&BZP.takeData().then(function(e){if(!(!e||e.t!=="follow"&&e.t!=="quote"&&e.t!=="client")){e.c&&(a.client=e.c);var t=e.p||e.title;t&&(a.project=String(t).slice(0,60)),e.price!==""&&e.price!=null&&isFinite(Number(e.price))&&Number(e.price)>0&&(a.price=String(Number(e.price)));var n=e.u||e.cur;n&&(a.cur=String(n).slice(0,8)),Object.keys(s).forEach(function(i){s[i].value=a[i]}),f()}})})();
