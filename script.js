const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const example = [
  {name:"Pallet A",weight:2,value:6},
  {name:"Crate B",weight:3,value:8},
  {name:"Box C",weight:4,value:9},
  {name:"Rack D",weight:5,value:10}
];
let activeAlgo = "brute";
let results = {};
let items = example.map(x=>({...x}));

function renderItems(){
  const list=$("#productList"); list.innerHTML="";
  items.forEach((item,i)=>{
    const row=document.createElement("div"); row.className="product-row";
    row.innerHTML=`<input aria-label="Product ${i+1} name" data-field="name" data-index="${i}" value="${escapeHTML(item.name)}" placeholder="Product name"><input aria-label="Weight" data-field="weight" data-index="${i}" type="number" min="1" value="${item.weight}" placeholder="Weight"><input aria-label="Value" data-field="value" data-index="${i}" type="number" min="1" value="${item.value}" placeholder="Value"><button class="remove-item" data-remove="${i}" aria-label="Remove item">×</button>`;
    list.appendChild(row);
  });
  $("#itemCount").textContent=`${items.length} ITEM${items.length===1?"":"S"} ADDED`;
}
function escapeHTML(str){return String(str).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("#productList").addEventListener("input",e=>{
  const field=e.target.dataset.field, i=Number(e.target.dataset.index);
  if(field && items[i]) items[i][field]=field==="name"?e.target.value:Number(e.target.value);
});
$("#productList").addEventListener("click",e=>{
  const i=e.target.dataset.remove;if(i!==undefined){items.splice(Number(i),1);renderItems();clearResults();}
});
$("#addProduct").addEventListener("click",()=>{
  if(items.length>=20){showError("You can add a maximum of 20 products.");return;}
  items.push({name:`Product ${items.length+1}`,weight:1,value:1});renderItems();clearResults();
});
$("#resetBtn").addEventListener("click",()=>{items=example.map(x=>({...x}));$("#capacity").value=10;renderItems();clearResults();$("#validation").classList.remove("error");});
$("#capacity").addEventListener("input",clearResults);
function showError(msg){$("#validation").textContent=msg;$("#validation").classList.add("error");}
function validate(){
  const cap=Number($("#capacity").value);
  if(!Number.isInteger(cap)||cap<1||cap>10000){showError("Capacity must be a whole number from 1 to 10,000.");return false;}
  if(items.length<1){showError("Add at least one product before running the algorithms.");return false;}
  if(items.length>20){showError("Maximum 20 products are supported.");return false;}
  for(let i=0;i<items.length;i++){
    const x=items[i];
    if(!x.name.trim()||!Number.isFinite(x.weight)||!Number.isInteger(x.weight)||x.weight<=0||!Number.isFinite(x.value)||!Number.isInteger(x.value)||x.value<=0){
      showError(`Check product ${i+1}: enter a name and positive whole-number weight and value.`);return false;
    }
  }
  $("#validation").textContent="Inputs validated. All algorithms use this same inventory.";
  $("#validation").classList.remove("error");return true;
}
function summarize(chosen, source){
  const weight=chosen.reduce((s,i)=>s+items[i].weight,0),value=chosen.reduce((s,i)=>s+items[i].value,0);
  return {chosen,weight,value,source};
}
function bruteForce(cap){
  let best=summarize([],"");
  const n=items.length;
  for(let mask=0;mask<(1<<n);mask++){
    let w=0,v=0,chosen=[];
    for(let i=0;i<n;i++)if(mask&(1<<i)){w+=items[i].weight;v+=items[i].value;chosen.push(i);}
    if(w<=cap&&v>best.value)best=summarize(chosen,"");
  }
  return {...best,steps:`The algorithm enumerated all 2^${n} = ${2**n} possible subsets. For each subset it added the weights and values, rejected any subset above capacity ${cap}, and retained the valid subset with the highest value.`,time:"O(2ⁿ)",space:"O(n)"};
}
function greedy(cap){
  const order=items.map((x,i)=>({i,ratio:x.value/x.weight})).sort((a,b)=>b.ratio-a.ratio);
  let chosen=[],weight=0;
  for(const entry of order){const x=items[entry.i];if(weight+x.weight<=cap){chosen.push(entry.i);weight+=x.weight;}}
  const result=summarize(chosen,"");
  return {...result,steps:`Products were sorted by value ÷ weight. The order was ${order.map(o=>`${items[o.i].name} (${o.ratio.toFixed(2)})`).join(", ")}. The algorithm selected each product if it still fitted. This is a fast heuristic; for 0/1 Knapsack it does not guarantee the global optimum.`,time:"O(n log n)",space:"O(n)"};
}
function dynamicProgramming(cap){
  const n=items.length,dp=Array.from({length:n+1},()=>new Array(cap+1).fill(0));
  for(let i=1;i<=n;i++){
    const {weight,value}=items[i-1];
    for(let c=0;c<=cap;c++){
      dp[i][c]=weight<=c?Math.max(dp[i-1][c],value+dp[i-1][c-weight]):dp[i-1][c];
    }
  }
  let c=cap,chosen=[];
  for(let i=n;i>0;i--){if(dp[i][c]!==dp[i-1][c]){chosen.push(i-1);c-=items[i-1].weight;}}
  chosen.reverse();
  const result=summarize(chosen,"");
  return {...result,steps:`A dynamic programming table was built for ${n} products and capacities 0 through ${cap}. Each cell stores the best value possible using the first i products at that capacity. For each product, the algorithm compares leaving it out with taking it (when it fits), then traces the table backwards to recover the selected products.`,time:"O(nW)",space:"O(nW)"};
}
function backtracking(cap){
  const n=items.length,order=items.map((x,i)=>i).sort((a,b)=>items[b].value-items[a].value);
  const suffix=new Array(n+1).fill(0);
  for(let i=n-1;i>=0;i--)suffix[i]=suffix[i+1]+items[order[i]].value;
  let bestValue=0,bestChosen=[],nodes=0,pruned=0;
  function search(pos,weight,value,chosen){
    nodes++;
    if(weight>cap){pruned++;return;}
    if(value>bestValue){bestValue=value;bestChosen=[...chosen];}
    if(pos===n||value+suffix[pos]<=bestValue){if(pos<n)pruned++;return;}
    const idx=order[pos],item=items[idx];
    chosen.push(idx);search(pos+1,weight+item.weight,value+item.value,chosen);chosen.pop();
    search(pos+1,weight,value,chosen);
  }
  search(0,0,0,[]);
  const result=summarize(bestChosen,"");
  return {...result,steps:`The search explored include/exclude decisions, considering higher-value products first. It pruned a branch when its current weight exceeded capacity or when even the sum of all remaining values could not beat the best solution found. It visited ${nodes} search nodes and pruned ${pruned} branches.`,time:"O(2ⁿ) worst case",space:"O(n)"};
}
const algorithmNames={brute:"Brute Force",greedy:"Greedy",dp:"Dynamic Programming",backtracking:"Backtracking"};
function clearResults(){
  results={};$("#bestValue").textContent="—";$("#bestWeight").textContent="Waiting for results";$("#resultTitle").textContent="Ready to optimize";$("#resultSubtitle").textContent="Run the algorithms to compare the results.";
  $("#comparisonStatus").textContent="NOT RUN YET";$("#comparisonBody").innerHTML='<tr><td colspan="5" class="table-empty">Results will appear here after execution.</td></tr>';
  $("#algorithmResult").innerHTML='<div class="empty-state"><div class="empty-graphic">⌁</div><h3>Waiting for your input</h3><p>Run all algorithms to see the selected products, total weight, total value, execution time and a step-by-step explanation.</p></div>';
}
$("#runAll").addEventListener("click",()=>{
  if(!validate())return;
  const cap=Number($("#capacity").value);
  const funcs={brute:bruteForce,greedy,dP:dynamicProgramming,dp:dynamicProgramming,backtracking};
  results={};
  for(const key of ["brute","greedy","dp","backtracking"]){
    const start=performance.now();const r=funcs[key](cap);r.elapsed=(performance.now()-start);results[key]=r;
  }
  const optimal=Math.max(results.brute.value,results.dp.value,results.backtracking.value);
  $("#bestValue").textContent=optimal;$("#bestWeight").textContent=`Best solution · capacity ${cap}`;
  $("#resultTitle").textContent="Optimization complete";$("#resultSubtitle").textContent=`${items.length} products evaluated across four algorithms.`;
  $("#comparisonStatus").textContent="4 ALGORITHMS EXECUTED";
  $("#comparisonBody").innerHTML=["brute","greedy","dp","backtracking"].map(k=>{
    const r=results[k],selected=r.chosen.length?r.chosen.map(i=>escapeHTML(items[i].name)).join(", "):"None";
    return `<tr><td><b>${algorithmNames[k]}</b></td><td>${selected}</td><td>${r.weight} / ${cap}</td><td class="${r.value===optimal?"optimal-cell":""}">${r.value}${r.value===optimal?" ✓":""}</td><td>${r.time}</td></tr>`;
  }).join("");
  renderAlgorithm(activeAlgo);
});
function renderAlgorithm(key){
  activeAlgo=key;$$(".algo-tab").forEach(b=>b.classList.toggle("active",b.dataset.algo===key));
  const r=results[key];if(!r)return;
  const chips=r.chosen.length?r.chosen.map(i=>`<span class="item-chip">${escapeHTML(items[i].name)} <b>${items[i].weight}w · ${items[i].value}v</b></span>`).join(""):'<span class="item-chip">No products selected</span>';
  const optimal=Math.max(results.brute.value,results.dp.value,results.backtracking.value);
  $("#algorithmResult").innerHTML=`<div class="result-summary"><div><h4>${algorithmNames[key]}</h4><p>${r.value===optimal?"This result matches the best known optimal value.":"This strategy found a valid, but not globally optimal, combination."}</p></div><div class="result-badges"><span>VALUE <b>${r.value}</b></span><span>WEIGHT <b>${r.weight}</b></span><span>TIME <b>${r.elapsed.toFixed(3)} ms</b></span></div></div><div class="selected-title">SELECTED PRODUCTS</div><div class="selected-items">${chips}</div><div class="steps-box"><h5>How this algorithm worked</h5><p>${escapeHTML(r.steps)}</p></div><div class="complexity-line"><span>TIME COMPLEXITY: <b>${r.time}</b></span><span>SPACE COMPLEXITY: <b>${r.space}</b></span></div>`;
}
$("#algorithmTabs").addEventListener("click",e=>{const btn=e.target.closest("[data-algo]");if(btn)renderAlgorithm(btn.dataset.algo);});

// Theme preference: System follows the operating-system setting; manual choices are remembered.
const themeSelect=$("#themeSelect");
function applyTheme(value){
  const prefersLight=window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches;
  document.body.classList.toggle("light",value==="light"||(value==="system"&&prefersLight));
}
const savedTheme=localStorage.getItem("smartGodownTheme")||"system";themeSelect.value=savedTheme;applyTheme(savedTheme);
themeSelect.addEventListener("change",()=>{localStorage.setItem("smartGodownTheme",themeSelect.value);applyTheme(themeSelect.value);});
if(window.matchMedia){window.matchMedia("(prefers-color-scheme: light)").addEventListener("change",()=>{if(themeSelect.value==="system")applyTheme("system");});}
$("#menuToggle").addEventListener("click",()=>$(".nav-links").classList.toggle("open"));
$$(".nav-links a").forEach(a=>a.addEventListener("click",()=>$(".nav-links").classList.remove("open")));
renderItems();
