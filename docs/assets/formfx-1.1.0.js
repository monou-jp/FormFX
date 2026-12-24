"use strict";var FormFx=(()=>{var I=Object.defineProperty;var Ie=Object.getOwnPropertyDescriptor;var He=Object.getOwnPropertyNames;var $e=Object.prototype.hasOwnProperty;var ke=(t,e,r)=>e in t?I(t,e,{enumerable:!0,configurable:!0,writable:!0,value:r}):t[e]=r;var b=(t,e)=>()=>(t&&(e=t(t=0)),e);var G=(t,e)=>{for(var r in e)I(t,r,{get:e[r],enumerable:!0})},Ce=(t,e,r,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of He(e))!$e.call(t,s)&&s!==r&&I(t,s,{get:()=>e[s],enumerable:!(n=Ie(e,s))||n.enumerable});return t};var Pe=t=>Ce(I({},"__esModule",{value:!0}),t);var p=(t,e,r)=>ke(t,typeof e!="symbol"?e+"":e,r);function De(t){return typeof CSS!="undefined"&&typeof CSS.escape=="function"?CSS.escape(t):t.replace(/[^a-zA-Z0-9_\u00A0-\uFFFF-]/g,e=>`\\${e}`).replace(/^(-?)([0-9])/,(e,r,n)=>`${r}\\3${n} `)}function L(t){return t.replace(/["\\]/g,e=>`\\${e}`)}function Q(t,e){let r=t.querySelector(`#${De(e)}`);if(r)return r;let n=t.querySelector(`[name="${L(e)}"]`);return n||t.querySelector(`[data-fx-id="${L(e)}"]`)}var D=b(()=>{"use strict"});function N(t){return t instanceof HTMLInputElement||t instanceof HTMLSelectElement||t instanceof HTMLTextAreaElement}function M(t){return N(t)?[t]:Array.from(t.querySelectorAll(te))}function qe(t){return t.form||t.getRootNode()||document}function ee(t,e,r){let n=r||qe(t);return Array.from(n.querySelectorAll(`input[type="${e}"][name="${L(t.name)}"]`))}function q(t,e){if(t instanceof HTMLInputElement){if(t.type==="checkbox"){if(t.name){let r=ee(t,"checkbox",e);if(r.length>1)return r.filter(n=>n.checked).map(n=>n.value)}return t.checked}if(t.type==="radio"){if(t.name){let r=ee(t,"radio",e).find(n=>n.checked);return r?r.value:null}return t.checked?t.value:null}return t.type==="number"||t.type==="range"?t.value===""||Number.isNaN(Number(t.value))?null:Number(t.value):t.value}return t instanceof HTMLSelectElement?t.multiple?Array.from(t.selectedOptions).map(r=>r.value):t.value:t instanceof HTMLTextAreaElement?t.value:null}function re(t,e){let r=Q(t,e);return r?q(r,t):null}function se(t){return N(t)?t:t.querySelector(te)}function _(t){let e=!1;return M(t).forEach(r=>{r instanceof HTMLInputElement?r.type==="checkbox"||r.type==="radio"?(r.checked&&(e=!0),r.checked=!1):r.type!=="button"&&r.type!=="submit"&&r.type!=="reset"&&r.type!=="hidden"&&(r.value!==""&&(e=!0),r.value=""):r instanceof HTMLSelectElement?(r.selectedIndex!==-1&&(e=!0),Array.from(r.options).forEach(n=>{n.selected=!1}),r.selectedIndex=-1):(r.value!==""&&(e=!0),r.value="")}),e}function ne(t,e,r=!1){(N(t)||!("disabled"in t)?M(t):[t]).forEach(s=>{let i=s;e?(i.disabled=!0,i.removeAttribute(R)):r&&i.closest(`[${F}]`)?(i.disabled=!0,i.setAttribute(R,"")):(i.disabled=!1,i.removeAttribute(R))})}var te,F,R,H=b(()=>{"use strict";D();te="input, select, textarea",F="data-fx-hidden",R="data-fx-hide-disabled"});function ie(t,e,r){let n=t.style.display!=="none",s=!1;if(e)n||(t.style.display=t.dataset.fxOriginalDisplay||""),delete t.dataset.fxOriginalDisplay,t.removeAttribute(F),r.disableOnHide&&M(t).forEach(i=>{i.hasAttribute(R)&&!i.closest(`[${F}]`)&&(i.disabled=!1,i.removeAttribute(R))});else{if(n){t.dataset.fxOriginalDisplay=t.style.display,t.style.display="none";let i=t.dataset.fxClearOnHide;(i!==void 0&&i!=="false"||r.clearOnHide)&&(s=_(t))}t.setAttribute(F,""),r.disableOnHide&&M(t).forEach(i=>{i.disabled||(i.disabled=!0,i.setAttribute(R,""))})}return s}function ae(t,e){M(t).forEach(r=>{r.required=e})}function U(t,e,r){ne(t,e,!!r.disableOnHide)}function oe(t){return _(t)}var le=b(()=>{"use strict";H()});function x(t,e){var r,n;switch(t.type){case"Literal":return t.value;case"Identifier":{if(t.name.startsWith("@row.")){let s=t.name.substring(5);return J(e.row,s)&&(r=e.row[s])!=null?r:null}return J(e.global,t.name)&&(n=e.global[t.name])!=null?n:null}case"UnaryExpression":{let s=x(t.argument,e);if(t.operator==="!")return!s;if(t.operator==="-")return-s;throw new Error(`Unknown unary operator: ${t.operator}`)}case"BinaryExpression":{let s=x(t.left,e),i=x(t.right,e);switch(t.operator){case"==":return s==i;case"!=":return s!=i;case"===":return s===i;case"!==":return s!==i;case">":return s>i;case">=":return s>=i;case"<":return s<i;case"<=":return s<=i;case"+":return s+i;case"-":return s-i;case"*":return s*i;case"/":return s/i;case"%":return s%i}throw new Error(`Unknown binary operator: ${t.operator}`)}case"LogicalExpression":{let s=x(t.left,e);if(t.operator==="&&")return s&&x(t.right,e);if(t.operator==="||")return s||x(t.right,e);throw new Error(`Unknown logical operator: ${t.operator}`)}case"CallExpression":{let s=J(e.functions,t.callee)?e.functions[t.callee]:void 0;if(typeof s!="function")throw new Error(`Unknown function: ${t.callee}`);let i=t.arguments.map(c=>x(c,e)),o=s(...i);return o===void 0?null:o}case"ArrayExpression":return t.elements.map(s=>x(s,e));default:throw new Error(`Unknown AST node type: ${t.type}`)}}var J,ue=b(()=>{"use strict";J=(t,e)=>!!t&&Object.prototype.hasOwnProperty.call(t,e)});function ce(t){let e=0,r=0;if(t.length===0)throw new Error("Empty expression");let n=()=>t[e],s=u=>{let h=n();return h&&h.type==="OPERATOR"&&u.includes(h.value)?h.value:null};function i(){if(++r>_e)throw new Error("Expression is nested too deeply")}function o(){i();try{return c()}finally{r--}}function c(){let u=l();for(;s(["||"]);){e++;let h=l();u={type:"LogicalExpression",operator:"||",left:u,right:h}}return u}function l(){let u=f();for(;s(["&&"]);){e++;let h=f();u={type:"LogicalExpression",operator:"&&",left:u,right:h}}return u}let a=()=>m(Be,E),d=()=>m(Je,a),f=()=>m(Ue,d);function m(u,h){let y=h(),A;for(;A=s(u);){e++;let O=h();y={type:"BinaryExpression",operator:A,left:y,right:O}}return y}function E(){let u=s(Ve);if(u){e++,i();try{return{type:"UnaryExpression",operator:u,argument:E()}}finally{r--}}return S()}function v(u,h,y){var O,Y;let A=[];if(((O=n())==null?void 0:O.type)===u&&((Y=n())==null?void 0:Y.value)===h)return e++,A;for(;;){A.push(o());let w=n();if((w==null?void 0:w.type)==="COMMA"){e++;continue}if((w==null?void 0:w.type)===u&&w.value===h)return e++,A;throw new Error(`Expected , or ${h} in ${y}`)}}function S(){let u=n();if(!u)throw new Error("Unexpected end of expression");if(u.type==="PAREN"&&u.value==="("){e++;let h=o(),y=n();if(!y||y.type!=="PAREN"||y.value!==")")throw new Error("Expected )");return e++,h}if(u.type==="IDENTIFIER"){e++;let h=n();if((h==null?void 0:h.type)==="PAREN"&&h.value==="("){if(u.value.startsWith("@"))throw new Error(`"${u.value}" is not a function`);e++;let y=v("PAREN",")",`function call "${u.value}"`);return{type:"CallExpression",callee:u.value,arguments:y}}return{type:"Identifier",name:u.value}}if(u.type==="BRACKET"&&u.value==="[")return e++,{type:"ArrayExpression",elements:v("BRACKET","]","array literal")};if(u.type==="NUMBER")return e++,{type:"Literal",value:parseFloat(u.value)};if(u.type==="STRING")return e++,{type:"Literal",value:u.value};if(u.type==="BOOLEAN")return e++,{type:"Literal",value:u.value==="true"};if(u.type==="NULL")return e++,{type:"Literal",value:null};throw new Error(`Unexpected token: ${u.value}`)}let T=o();if(e<t.length)throw new Error(`Unexpected token: ${t[e].value}`);return T}var _e,Ue,Je,Be,Ve,de=b(()=>{"use strict";_e=100,Ue=["==","!=","===","!==",">",">=","<","<="],Je=["+","-"],Be=["*","/","%"],Ve=["!","-"]});function pe(t){if(typeof t!="string")throw new Error("Expression must be a string");if(t.length>fe)throw new Error(`Expression is too long (max ${fe} characters)`);let e=[],r=0,n=()=>{let s="";for(;r<t.length&&ze.test(t[r]);)s+=t[r],r++;return s};for(;r<t.length;){let s=t[r];if(/\s/.test(s)){r++;continue}if(s==="("||s===")"){e.push({type:"PAREN",value:s}),r++;continue}if(s==="["||s==="]"){e.push({type:"BRACKET",value:s}),r++;continue}if(s===","){e.push({type:"COMMA",value:s}),r++;continue}if(s==="#"){let l=r;r++;let a=n();if(!a)throw new Error(`Expected identifier after "#" at position ${l}`);e.push({type:"IDENTIFIER",value:a});continue}if(s==="@"){let l=r;if(r++,n()!=="row"||t[r]!==".")throw new Error(`Unsupported reference at position ${l} (only "@row.<field>" is supported)`);r++;let d=n();if(!d)throw new Error(`Expected field name after "@row." at position ${l}`);e.push({type:"IDENTIFIER",value:`@row.${d}`});continue}if(/[0-9]/.test(s)){let l=t.slice(r).match(/^[0-9]+(\.[0-9]+)?/);e.push({type:"NUMBER",value:l[0]}),r+=l[0].length;continue}if(s==="'"||s==='"'){let l=s,a=r,d="",f=!1;for(r++;r<t.length;){let m=t[r];if(m==="\\"&&r+1<t.length){d+=t[r+1],r+=2;continue}if(m===l){f=!0,r++;break}d+=m,r++}if(!f)throw new Error(`Unterminated string starting at position ${a}`);e.push({type:"STRING",value:d});continue}let i=t.slice(r,r+3);if(je.includes(i)){e.push({type:"OPERATOR",value:i}),r+=3;continue}let o=t.slice(r,r+2);if(We.includes(o)){e.push({type:"OPERATOR",value:o}),r+=2;continue}if(Ke.includes(s)){e.push({type:"OPERATOR",value:s}),r++;continue}let c=t.slice(r).match(Xe);if(c){let l=c[0];l==="true"||l==="false"?e.push({type:"BOOLEAN",value:l}):l==="null"?e.push({type:"NULL",value:l}):e.push({type:"IDENTIFIER",value:l}),r+=l.length;continue}throw new Error(`Unexpected character: ${s} at position ${r}`)}return e}var fe,ze,Xe,je,We,Ke,he=b(()=>{"use strict";fe=2e3,ze=/[a-zA-Z0-9_-]/,Xe=/^[a-zA-Z_][a-zA-Z0-9_]*/,je=["===","!=="],We=["==","!=",">=","<=","&&","||"],Ke=["!","<",">","+","-","*","/","%"]});function $(t){return ce(pe(t))}function B(t){return{type:"UnaryExpression",operator:"!",argument:t}}function xe(t,e={}){let r=[];return ge.forEach(n=>{let s=`data-fx-${n}`;t.querySelectorAll(`[${s}]`).forEach(o=>{let c=o.getAttribute(s)||"";try{let l=$(c),a=n;a==="hide"&&(a="show",l=B(l)),r.push({element:o,type:a,expression:n==="hide"?`!(${c})`:c,ast:l,deps:me(l),source:"attribute"})}catch(l){console.warn(`[FormFx] Failed to parse expression "${c}" for ${s}:`,l)}})}),Array.isArray(e.rules)&&e.rules.forEach(n=>{try{if(!n||typeof n.if!="string")throw new Error('"if" must be a string');let s=$(n.if),i=(o,c)=>{Array.isArray(o)&&o.forEach(l=>{!l||typeof l!="object"||Object.entries(l).forEach(([a,d])=>{if(typeof d!="string"||!d)return;if(!Ze.has(a)){console.warn(`[FormFx] Unknown effect "${a}" in JSON rule`,n);return}let f=a==="require"?"required":a,m=n.if,E=s;f==="hide"&&(f="show",E=B(s),m=`!(${n.if})`),c&&(E=B(E),m=`!(${m})`);let v;try{v=t.querySelectorAll(d)}catch{console.warn(`[FormFx] Invalid selector "${d}" in JSON rule`,n);return}let S=me(E);v.forEach(T=>{r.push({id:n.id,element:T,type:f,expression:m,ast:E,deps:S,source:"json",rawRule:n,disabled:n.disabled})})})})};i(n.then,!1),i(n.else,!0)}catch(s){console.warn("[FormFx] Failed to parse JSON rule:",n,s)}}),r}function me(t){let e=new Set,r=new Set;function n(s){s.type==="Identifier"?s.name.startsWith("@row.")?r.add(s.name.substring(5)):e.add(s.name):s.type==="BinaryExpression"||s.type==="LogicalExpression"?(n(s.left),n(s.right)):s.type==="UnaryExpression"?n(s.argument):s.type==="CallExpression"?s.arguments.forEach(n):s.type==="ArrayExpression"&&s.elements.forEach(n)}return n(t),{global:Array.from(e),row:Array.from(r)}}function V(t){let e=Object.create(null);return Object.keys(ve).forEach(r=>{e[r]=ve[r]}),t&&Object.keys(t).forEach(r=>{if(!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(r)||typeof t[r]!="function"){console.warn(`[FormFx] Ignored invalid custom function "${r}"`);return}e[r]=t[r]}),e}function be(t){return t.map((e,r)=>({rule:e,index:r})).sort((e,r)=>Ee[e.rule.type]-Ee[r.rule.type]||e.index-r.index).map(e=>e.rule)}function z(t,e,r,n=V(r.functions)){let s=[],i=!1,o=Object.create(null);e.forEach(a=>{a.deps.global.forEach(d=>{d in o||(o[d]=re(t,d))})});let c={global:o,functions:n},l=new Map;return e.forEach(a=>{a.source==="json"&&(l.has(a.element)||l.set(a.element,new Set),l.get(a.element).add(a.type))}),e.forEach(a=>{var d;if(a.disabled){r.debug&&s.push({rule:a,result:!1,elements:[a.element]});return}if(!(a.source==="attribute"&&((d=l.get(a.element))!=null&&d.has(a.type))))try{let f,m=a.element.closest("[data-fx-item]");m&&(f=Object.create(null),a.deps.row.forEach(S=>{let T=m.querySelector(`[data-fx-field="${L(S)}"]`),u=T?se(T):null;f[S]=u?q(u,m):null}));let E={...c,row:f},v=!!x(a.ast,E);switch(r.debug&&(s.push({rule:a,result:v,elements:[a.element]}),console.debug(`[FormFx Debug] Rule: ${a.type}="${a.expression}" (source: ${a.source}, result: ${v})`,{element:a.element,result:v,context:E})),a.type){case"show":ie(a.element,v,r)&&(i=!0);break;case"required":ae(a.element,v);break;case"disabled":U(a.element,v,r);break;case"enable":U(a.element,!v,r);break;case"clear":v&&a.lastResult===!1&&oe(a.element)&&(i=!0);break}a.lastResult=v}catch(f){let m=f instanceof Error?f.message:String(f);r.debug?(s.push({rule:a,result:"error",error:m,elements:[a.element]}),console.warn(`[FormFx Debug] Evaluation failed: "${a.expression}"`,f)):console.warn(`[FormFx] Failed to evaluate expression "${a.expression}":`,f)}}),{debugInfos:s,valuesChanged:i}}var ge,ye,Ze,Ye,ve,Ee,X=b(()=>{"use strict";le();D();H();ue();de();he();ge=["show","hide","required","disabled","enable","clear"],ye=ge.map(t=>`data-fx-${t}`),Ze=new Set(["show","hide","require","required","disabled","enable","clear"]);Ye=t=>t==null||typeof t=="string"&&t.trim()===""||Array.isArray(t)&&t.length===0,ve={in:(t,e)=>Array.isArray(e)?e.includes(t):!1,contains:(t,e)=>typeof t=="string"?e!=null&&t.includes(String(e)):Array.isArray(t)?t.includes(e):!1,empty:t=>Ye(t),len:t=>typeof t=="string"||Array.isArray(t)?t.length:0,startsWith:(t,e)=>typeof t=="string"&&e!==null&&e!==void 0&&t.startsWith(String(e)),endsWith:(t,e)=>typeof t=="string"&&e!==null&&e!==void 0&&t.endsWith(String(e))};Ee={show:0,hide:0,required:1,disabled:2,enable:2,clear:3}});function g(t){return String(t!=null?t:"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}var W=b(()=>{"use strict"});var Fe={};G(Fe,{RuleEditor:()=>K});var et,K,Ne=b(()=>{"use strict";W();X();et=[{value:"show",label:"show"},{value:"hide",label:"hide"},{value:"required",label:"require"},{value:"disabled",label:"disabled"},{value:"enable",label:"enable"},{value:"clear",label:"clear"}],K=class{constructor(e,r){this.fx=e;this.options=r;p(this,"container");p(this,"activeRuleIndex",null);p(this,"rules",[]);p(this,"error",null);p(this,"handleClick",e=>{var s;let r=(s=e.target)==null?void 0:s.closest("[data-action]");if(!r||!this.container.contains(r))return;switch(r.dataset.action){case"add-rule":this.addRule();break;case"select-rule":this.syncForm(),this.activeRuleIndex=Number(r.dataset.index),this.error=null,this.render();break;case"save-rule":this.saveRule();break;case"delete-rule":this.deleteRule();break;case"add-effect":this.addEffect(r.dataset.list);break;case"remove-effect":this.removeEffect(r.dataset.list,Number(r.dataset.index));break}});if(!r||!r.mount)throw new TypeError('[FormFx] RuleEditor requires a "mount" element');this.container=document.createElement("div"),this.container.className="formfx-editor",this.container.addEventListener("click",this.handleClick)}mount(){this.rules=this.fx.exportRules(),this.options.mount.appendChild(this.container),this.render()}destroy(){this.container.removeEventListener("click",this.handleClick),this.container.remove()}get activeRule(){var e;return this.activeRuleIndex!==null&&(e=this.rules[this.activeRuleIndex])!=null?e:null}render(){this.container.innerHTML=`
      <div class="formfx-editor-header">
        <div class="formfx-editor-title">FormFx Rule Editor</div>
        <div class="formfx-editor-actions">
          <button type="button" class="formfx-btn formfx-btn-primary" data-action="add-rule">+ Add Rule</button>
        </div>
      </div>
      <div class="formfx-editor-body">
        <div class="formfx-rule-list">${this.renderRuleList()}</div>
        <div class="formfx-rule-form">${this.renderRuleForm()}</div>
      </div>
    `}renderRuleList(){return this.rules.map((e,r)=>`
      <div class="formfx-rule-item ${this.activeRuleIndex===r?"active":""}" data-action="select-rule" data-index="${r}">
        <div class="formfx-rule-item-id">${g(e.id||"(no id)")}</div>
        <div class="formfx-rule-item-expr">if: ${g(e.if)}</div>
      </div>
    `).join("")||'<div class="formfx-empty-state">No rules defined</div>'}renderRuleForm(){let e=this.activeRule;return e?`
      <div class="formfx-field-group">
        <label class="formfx-label">Rule ID</label>
        <input type="text" class="formfx-input" data-field="id" value="${g(e.id||"")}">
      </div>
      <div class="formfx-field-group">
        <label class="formfx-label">If Condition (DSL)</label>
        <textarea class="formfx-textarea" data-field="if" rows="3">${g(e.if)}</textarea>
      </div>

      <div class="formfx-field-group">
        <label class="formfx-label">Then Effects</label>
        <div>${this.renderEffectList("then",e.then)}</div>
        <button type="button" class="formfx-btn" data-action="add-effect" data-list="then">+ Add Effect</button>
      </div>

      <div class="formfx-field-group">
        <label class="formfx-label">Else Effects (Optional)</label>
        <div>${this.renderEffectList("else",e.else||[])}</div>
        <button type="button" class="formfx-btn" data-action="add-effect" data-list="else">+ Add Effect</button>
      </div>

      ${this.error?`<div class="formfx-error" role="alert">${g(this.error)}</div>`:""}

      <div style="margin-top: 40px; display: flex; justify-content: space-between;">
        <button type="button" class="formfx-btn formfx-btn-primary" data-action="save-rule">Save Changes</button>
        <button type="button" class="formfx-btn formfx-btn-danger" data-action="delete-rule">Delete Rule</button>
      </div>

      <div class="formfx-json-preview">
        <div class="formfx-label">JSON Preview (Readonly)</div>
        <div class="formfx-json-content">${g(JSON.stringify(e,null,2))}</div>
      </div>
    `:'<div class="formfx-empty-state">Select a rule to edit</div>'}renderEffectList(e,r){return r.map((n,s)=>{var l;let i=Object.entries(n)[0]||["show",""],o=i[0]==="require"?"required":i[0],c=String((l=i[1])!=null?l:"");return`
        <div class="formfx-effect-row" data-list="${e}" data-index="${s}">
          <select class="formfx-select fx-effect-type" style="width: 120px;">
            ${et.map(a=>`<option value="${a.value}" ${o===a.value?"selected":""}>${a.label}</option>`).join("")}
          </select>
          <input type="text" class="formfx-input fx-effect-selector" placeholder="#id" value="${g(c)}">
          <button type="button" class="formfx-btn formfx-btn-danger" data-action="remove-effect" data-list="${e}" data-index="${s}" aria-label="Remove effect">\xD7</button>
        </div>
      `}).join("")}syncForm(){let e=this.activeRule;if(!e)return;let r=this.container.querySelector('[data-field="id"]'),n=this.container.querySelector('[data-field="if"]');if(!r||!n)return;let s=r.value.trim();s?e.id=s:delete e.id,e.if=n.value;let i=c=>{let l=this.container.querySelectorAll(`.formfx-effect-row[data-list="${c}"]`);return Array.from(l).map(a=>{let d=a.querySelector(".fx-effect-type").value,f=a.querySelector(".fx-effect-selector").value.trim();return{[d]:f}})};e.then=i("then");let o=i("else");o.length>0?e.else=o:delete e.else}validate(e){try{$(e.if)}catch(n){return`Invalid condition: ${n instanceof Error?n.message:String(n)}`}let r=[...e.then,...e.else||[]];for(let n of r){let s=Object.values(n)[0];if(!s)return"Effect selector must not be empty";try{document.createDocumentFragment().querySelector(s)}catch{return`Invalid selector: ${s}`}}return null}commit(){this.fx.pause();try{this.fx.importRules(this.rules)}finally{this.fx.resume()}this.rules=this.fx.exportRules()}addRule(){this.syncForm(),this.rules.push({id:`rule_${Date.now()}`,if:"true",then:[{show:""}]}),this.activeRuleIndex=this.rules.length-1,this.error=null,this.render()}saveRule(){if(this.activeRule){this.syncForm(),this.error=null;for(let r=0;r<this.rules.length;r++){let n=this.validate(this.rules[r]);if(n){this.activeRuleIndex=r,this.error=n;break}}this.error||this.commit(),this.render()}}deleteRule(){this.activeRuleIndex===null||!confirm("Are you sure you want to delete this rule?")||(this.rules.splice(this.activeRuleIndex,1),this.activeRuleIndex=null,this.error=null,this.commit(),this.render())}addEffect(e){let r=this.activeRule;r&&(this.syncForm(),e==="then"?r.then.push({show:""}):(r.else=r.else||[],r.else.push({show:""})),this.render())}removeEffect(e,r){let n=this.activeRule;if(!n)return;this.syncForm();let s=e==="then"?n.then:n.else;s==null||s.splice(r,1),n.else&&n.else.length===0&&delete n.else,this.render()}}});var rt={};G(rt,{FormFx:()=>P});X();function Te(t,e){let r=()=>{e()},n=null,s=()=>{n&&clearTimeout(n),n=setTimeout(()=>{n=null,e()},0)};return t.addEventListener("input",r),t.addEventListener("change",r),t.addEventListener("reset",s),()=>{t.removeEventListener("input",r),t.removeEventListener("change",r),t.removeEventListener("reset",s),n&&clearTimeout(n)}}function we(t,e,r=[]){let n=!1,s=new MutationObserver(i=>{i.some(c=>c.type==="attributes"||c.type==="childList"&&(c.addedNodes.length>0||c.removedNodes.length>0))&&!n&&(n=!0,queueMicrotask(()=>{n=!1,e()}))});return s.observe(t,{childList:!0,subtree:!0,...r.length>0?{attributes:!0,attributeFilter:r}:{}}),s}H();var Ge=10;function Re(t,e,r){let n=t.getAttribute(e);if(n===null||n.trim()==="")return r;let s=parseInt(n,10);return Number.isFinite(s)&&s>=0?s:r}function Qe(t,e){return e.closest("[data-fx-repeater]")===t}function k(t,e){return Array.from(t.querySelectorAll(e)).find(r=>Qe(t,r))||null}function Le(t,e){let r=t.querySelectorAll("[data-fx-repeater]"),n=[];return r.forEach(s=>{let i=k(s,"[data-fx-list]")||s,o={container:s,name:s.getAttribute("data-fx-name")||s.getAttribute("data-fx-repeater")||"",min:Re(s,"data-fx-min",0),max:Re(s,"data-fx-max",Ge),addButton:k(s,"[data-fx-add]"),listContainer:i,template:k(s,"template[data-fx-template]")||k(s,"template")};if(!o.template){console.warn("[FormFx] Repeater template not found",s);return}let c=()=>Me(o),l=d=>{if(d.preventDefault(),c().length<o.max){let f=Ae(o);j(o),e(),f&&Se(o,"formfx:add",f)}};if(o.addButton){let d=o.addButton;d.addEventListener("click",l),n.push(()=>d.removeEventListener("click",l))}let a=d=>{var v;let f=d.target,m=(v=f==null?void 0:f.closest)==null?void 0:v.call(f,"[data-fx-remove]");if(!m)return;let E=m.closest("[data-fx-item]");!E||E.parentElement!==o.listContainer||(d.preventDefault(),!(c().length<=o.min)&&(E.remove(),j(o),e(),Se(o,"formfx:remove",E)))};for(o.listContainer.addEventListener("click",a),n.push(()=>o.listContainer.removeEventListener("click",a));c().length<Math.min(o.min,o.max)&&Ae(o););j(o)}),()=>n.forEach(s=>s())}function Se(t,e,r){t.container.dispatchEvent(new CustomEvent(e,{bubbles:!0,detail:{name:t.name,item:r}}))}function Me(t){return Array.from(t.listContainer.children).filter(e=>e instanceof HTMLElement&&e.hasAttribute("data-fx-item"))}function Ae(t){let r=t.template.content.cloneNode(!0).querySelector("[data-fx-item]");return r?(t.listContainer.appendChild(r),r):(console.warn("[FormFx] Repeater template must contain an element with [data-fx-item]",t.container),null)}function j(t){let e=Me(t);e.forEach((r,n)=>{r.setAttribute("data-fx-index",n.toString()),r.querySelectorAll("[data-fx-field]").forEach(i=>{var l;if(i.closest("[data-fx-item]")!==r)return;let o=N(i)?[i]:Array.from(i.querySelectorAll("input, select, textarea")),c=i.getAttribute("data-fx-field")||"";if(!c){if(c=((l=o[0])==null?void 0:l.getAttribute("name"))||"",!c)return;i.setAttribute("data-fx-field",c)}t.name&&o.forEach(a=>{a.name=`${t.name}[${n}].${c}`})}),r.querySelectorAll("[data-fx-remove]").forEach(i=>{if(i.closest("[data-fx-item]")!==r)return;let o=e.length<=t.min;"disabled"in i&&(i.disabled=o),o?i.setAttribute("aria-disabled","true"):i.removeAttribute("aria-disabled")})}),t.addButton&&(t.addButton.style.display=e.length>=t.max?"none":"")}W();var C=class{constructor(){p(this,"container",null);p(this,"shadow",null);p(this,"persistInfo",null);p(this,"isMinimized",!1);p(this,"pos",{x:10,y:10});p(this,"isDragging",!1);p(this,"dragStart",{x:0,y:0});p(this,"lastInfos",null);p(this,"onMouseMove",e=>{this.isDragging&&(this.pos.x=this.dragStart.x-e.clientX,this.pos.y=this.dragStart.y-e.clientY,this.updatePosition())});p(this,"onMouseUp",()=>{this.isDragging&&(this.isDragging=!1,this.saveState())});this.loadState(),this.container=document.createElement("div"),this.container.id="formfx-debug-panel",this.shadow=this.container.attachShadow({mode:"open"}),this.render(),document.body.appendChild(this.container),window.addEventListener("mousemove",this.onMouseMove),window.addEventListener("mouseup",this.onMouseUp)}loadState(){try{let e=window.localStorage.getItem("formfx-debug-state");if(e){let r=JSON.parse(e);this.isMinimized=!!r.isMinimized,r.pos&&Number.isFinite(r.pos.x)&&Number.isFinite(r.pos.y)&&(this.pos={x:Number(r.pos.x),y:Number(r.pos.y)})}}catch{}}saveState(){try{window.localStorage.setItem("formfx-debug-state",JSON.stringify({isMinimized:this.isMinimized,pos:this.pos}))}catch{}}bindShadowEvents(){if(!this.shadow)return;let e=this.shadow.querySelector(".header");e&&(e.style.cursor="move",e.addEventListener("mousedown",n=>{this.isDragging=!0,this.dragStart={x:n.clientX+this.pos.x,y:n.clientY+this.pos.y},n.preventDefault()}));let r=this.shadow.getElementById("toggle-minimize");r==null||r.addEventListener("mousedown",n=>n.stopPropagation()),r==null||r.addEventListener("click",n=>{n.stopPropagation(),this.isMinimized=!this.isMinimized,this.render(),this.updatePosition(),this.saveState()})}updatePosition(){this.container&&(this.container.style.bottom=`${this.pos.y}px`,this.container.style.right=`${this.pos.x}px`)}setPersistInfo(e){this.persistInfo=e,this.render()}render(){this.shadow&&(this.shadow.innerHTML=`
      <style>
        :host {
          position: fixed;
          bottom: ${this.pos.y}px;
          right: ${this.pos.x}px;
          width: 350px;
          max-height: 80vh;
          background: rgba(0, 0, 0, 0.85);
          color: white;
          font-family: monospace;
          font-size: 12px;
          border-radius: 8px;
          overflow: hidden;
          z-index: 10000;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          border: 1px solid #444;
          display: flex;
          flex-direction: column;
        }
        .header {
          padding: 8px 12px;
          background: #222;
          border-bottom: 1px solid #444;
          font-weight: bold;
          display: flex;
          justify-content: space-between;
          align-items: center;
          user-select: none;
        }
        .content {
          padding: 8px;
          overflow-y: auto;
          display: ${this.isMinimized?"none":"block"};
        }
        .header-controls {
          display: flex;
          gap: 8px;
        }
        .btn-icon {
          cursor: pointer;
          padding: 2px 6px;
          border-radius: 4px;
          background: #444;
          border: none;
          color: white;
          font-size: 10px;
        }
        .btn-icon:hover {
          background: #666;
        }
        .rule {
          margin-bottom: 8px;
          padding: 6px;
          border-radius: 4px;
          background: #333;
        }
        .rule-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;
        }
        .rule-id {
          color: #aaa;
          font-size: 10px;
        }
        .rule-expr {
          word-break: break-all;
          color: #88ccff;
        }
        .status {
          font-weight: bold;
          padding: 2px 4px;
          border-radius: 2px;
          font-size: 10px;
        }
        .status-true { background: #228b22; }
        .status-false { background: #b22222; }
        .status-error { background: #ff4500; }
        .status-disabled { background: #666; color: #ccc; }
        .persist-badge {
          font-size: 9px;
          background: #444;
          padding: 1px 4px;
          border-radius: 4px;
          color: #00ff00;
          border: 1px solid #00ff00;
        }
        .header-top {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .effects {
          margin-top: 4px;
          padding-left: 12px;
          border-left: 2px solid #555;
          font-size: 11px;
        }
        .effect-item {
          margin-top: 2px;
        }
        .effect-skipped {
          color: #888;
          text-decoration: line-through;
        }
        .error-msg {
          color: #ff6347;
          font-size: 10px;
          margin-top: 4px;
        }
      </style>
      <div class="header">
        <div class="header-top">
          <span>FormFx Debug</span>
          ${this.persistInfo?`<span class="persist-badge" title="${g(this.persistInfo.storage+": "+this.persistInfo.key)}">PERSIST</span>`:""}
        </div>
        <div class="header-controls">
          <button id="toggle-minimize" class="btn-icon">${this.isMinimized?"\u25A1":"_"}</button>
        </div>
      </div>
      <div id="rule-list" class="content">
        Waiting for evaluation...
      </div>
    `,this.bindShadowEvents(),this.lastInfos&&this.update(this.lastInfos))}update(e){if(this.lastInfos=e,!this.shadow)return;let r=this.shadow.getElementById("rule-list");r&&(r.innerHTML=e.map(n=>{let{rule:s,result:i,error:o}=n,c=i==="error"?"status-error":i?"status-true":"status-false",l=i==="error"?"ERROR":String(i).toUpperCase();s.disabled&&(c="status-disabled",l="DISABLED");let a=g(`${s.type} ${this.getSelector(s.element)}`);return i!==!0&&i!=="error"&&!s.disabled&&(a=`<span class="effect-skipped">${a} (skipped)</span>`),s.disabled&&(a=`<span class="effect-skipped">${a}</span>`),`
        <div class="rule">
          <div class="rule-header">
            <span class="rule-id">${g(s.id||(s.source==="attribute"?"Attr":"JSON"))}</span>
            <span class="status ${c}">${l}</span>
          </div>
          <div class="rule-expr">${g(s.expression)}</div>
          <div class="effects">
            <div class="effect-item">${a}</div>
          </div>
          ${o?`<div class="error-msg">Error: ${g(o)}</div>`:""}
        </div>
      `}).join("")||"No rules")}getSelector(e){if(e.id)return`#${e.id}`;let r=typeof e.className=="string"?e.className.trim():"";return r?`.${r.split(/\s+/).join(".")}`:e.tagName.toLowerCase()}destroy(){window.removeEventListener("mousemove",this.onMouseMove),window.removeEventListener("mouseup",this.onMouseUp),this.container&&this.container.parentNode&&this.container.parentNode.removeChild(this.container),this.container=null,this.shadow=null}show(){this.container&&(this.container.style.display="block")}hide(){this.container&&(this.container.style.display="none")}};var tt=5;function Z(t){return JSON.parse(JSON.stringify(t))}function Oe(t){return Array.isArray(t)&&t.every(e=>e!==null&&typeof e=="object"&&typeof e.if=="string"&&Array.isArray(e.then)&&(e.else===void 0||Array.isArray(e.else))&&(e.id===void 0||typeof e.id=="string"))}var P=class{constructor(e,r={}){this.formElement=e;p(this,"rules",[]);p(this,"options");p(this,"functions");p(this,"cleanupEvents",null);p(this,"cleanupRepeaters",null);p(this,"observer",null);p(this,"debugPanel",null);p(this,"isPaused",!1);p(this,"isMounted",!1);p(this,"lastResults",new WeakMap);if(!e||typeof e.querySelectorAll!="function")throw new TypeError("[FormFx] A form (or container) element is required");this.options={disableOnHide:!0,clearOnHide:!1,...r},this.options.rules&&(this.options.rules=Z(this.options.rules)),this.functions=V(this.options.functions),this.loadPersistedRules()}mount(){if(this.isMounted){console.warn("[FormFx] mount() was called on an already mounted instance");return}this.isMounted=!0,this.options.debug&&this.createDebugPanel(),this.setupRepeaters(),this.refreshRules(),this.cleanupEvents=Te(this.formElement,()=>this.evaluate()),this.observer=we(this.formElement,()=>{this.isMounted&&(this.setupRepeaters(),this.refreshRules(),this.evaluate())},ye),this.evaluate()}reEvaluate(){this.evaluate()}setupRepeaters(){this.cleanupRepeaters&&this.cleanupRepeaters(),this.cleanupRepeaters=Le(this.formElement,()=>{this.refreshRules(),this.evaluate()})}refreshRules(){this.rules.forEach(e=>{if(e.lastResult===void 0)return;let r=this.lastResults.get(e.element);r||(r=new Map,this.lastResults.set(e.element,r)),r.set(this.ruleKey(e),e.lastResult)}),this.rules=be(xe(this.formElement,this.options)),this.rules.forEach(e=>{var n;let r=(n=this.lastResults.get(e.element))==null?void 0:n.get(this.ruleKey(e));r!==void 0&&(e.lastResult=r)})}ruleKey(e){var r;return`${e.source}|${(r=e.id)!=null?r:""}|${e.type}|${e.expression}`}evaluate(){if(this.isPaused)return;let e=z(this.formElement,this.rules,this.options,this.functions);for(let r=1;e.valuesChanged&&r<tt;r++)e=z(this.formElement,this.rules,this.options,this.functions);this.debugPanel&&this.debugPanel.update(e.debugInfos)}pause(){this.isPaused=!0}resume(){this.isPaused=!1,this.evaluate()}exportRules(){return Z(this.options.rules||[])}importRules(e){if(!Oe(e))throw new TypeError("[FormFx] importRules() expects an array of rules ({ if: string, then: [] })");this.options.rules=Z(e),this.savePersistedRules(),this.refreshRules(),this.evaluate()}setDebug(e){this.options.debug=e,e?this.debugPanel?(this.debugPanel.show(),this.evaluate()):(this.createDebugPanel(),this.evaluate()):this.debugPanel&&this.debugPanel.hide()}createDebugPanel(){this.debugPanel=new C,this.options.persist&&this.debugPanel.setPersistInfo(this.options.persist)}async enableRuleEditor(e){let{RuleEditor:r}=await Promise.resolve().then(()=>(Ne(),Fe)),n=new r(this,e);return n.mount(),n}getStorage(){let{persist:e}=this.options;if(!e)return null;try{if(e.storage==="localStorage")return window.localStorage;if(e.storage==="sessionStorage")return window.sessionStorage;console.warn(`[FormFx] Unknown persist storage "${e.storage}"`)}catch{}return null}loadPersistedRules(){let e=this.getStorage();if(e)try{let r=e.getItem(this.options.persist.key);if(!r)return;let n=JSON.parse(r);Oe(n)?this.options.rules=n:console.warn("[FormFx] Ignored invalid persisted rules")}catch(r){console.error("[FormFx] Failed to load persisted rules:",r)}}savePersistedRules(){let e=this.getStorage(),{rules:r}=this.options;if(!(!e||!r))try{e.setItem(this.options.persist.key,JSON.stringify(r))}catch(n){console.error("[FormFx] Failed to save rules:",n)}}setRuleDisabled(e,r){this.rules.forEach(n=>{n.id===e&&n.source==="json"&&(n.disabled=r)}),this.options.rules&&(this.options.rules.forEach(n=>{n.id===e&&(n.disabled=r)}),this.savePersistedRules()),this.evaluate()}enableRule(e){this.setRuleDisabled(e,!1)}disableRule(e){this.setRuleDisabled(e,!0)}destroy(){this.isMounted=!1,this.cleanupEvents&&this.cleanupEvents(),this.cleanupRepeaters&&this.cleanupRepeaters(),this.observer&&this.observer.disconnect(),this.debugPanel&&this.debugPanel.destroy(),this.cleanupEvents=null,this.cleanupRepeaters=null,this.observer=null,this.debugPanel=null,this.rules=[]}};return Pe(rt);})();
if(typeof FormFx==="object"&&FormFx&&FormFx.FormFx){FormFx=Object.assign(FormFx.FormFx,FormFx);}
