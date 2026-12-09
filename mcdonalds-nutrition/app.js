(() => {
  "use strict";

  const STORAGE_KEY = "hk-mcd-nutrition-order-v1";
  const ADULT_ENERGY_REFERENCES = [
    { maxAge:49, male:{ low:2150, medium:2550, high:3000 }, female:{ low:1700, medium:2100, high:2450 } },
    { maxAge:64, male:{ low:1950, medium:2400, high:2800 }, female:{ low:1600, medium:1950, high:2300 } },
    { maxAge:74, male:{ low:1900, medium:2300, high:null }, female:{ low:1550, medium:1850, high:null } },
    { maxAge:120, male:{ low:1800, medium:2200, high:null }, female:{ low:1500, medium:1750, high:null } }
  ];
  const PROTEIN_TARGET_G_PER_KG = { low:1.0, medium:1.2, high:1.6 };
  const KCAL_PER_KG_CHANGE = 7700;
  const MAX_DAILY_KCAL_ADJUSTMENT = 300;
  const MIN_DAILY_KCAL_TARGET = 1000;
  const DAILY_KCAL_ROUNDING = 50;
  const MIN_GOAL_WEIGHT = 1;
  const MAX_GOAL_WEIGHT = 300;

  const PRODUCTS = [
    { id:"200039", name:"漢堡飽", english:"Hamburger", category:"牛肉", kcal:239, protein:12.4, sodium:412, bun:"regular", beef:1, pickle:true, onion:true, inSauce:"茄汁（堡內份量未知）" },
    { id:"200198", name:"板燒雞腿飽（走醬）", english:"GCB no sauce", category:"雞肉", kcal:290, protein:22.6, sodium:803, bun:"regular", chicken:1, gcbSauce:false, officialNoSauce:true },
    { id:"200031", name:"麥芝蛋飽", english:"Egg & Cheese Burger", category:"其他", kcal:302, protein:14.1, sodium:725, bun:"regular", egg:1, cheese:1 },
    { id:"200036", name:"芝士漢堡飽", english:"Cheeseburger", category:"牛肉", kcal:333, protein:17.9, sodium:697, bun:"regular", beef:1, cheese:1, pickle:true, onion:true, inSauce:"茄汁（堡內份量未知）" },
    { id:"200038", name:"魚柳飽", english:"Filet-O-Fish", category:"其他", kcal:337, protein:15, sodium:598, bun:"regular", fish:true, halfCheese:true, inSauce:"魚柳包沙律醬（份量未知）" },
    { id:"200034", name:"火腿扒芝士漢堡", english:"Ham N Cheese", category:"其他", kcal:346, protein:12.9, sodium:701, bun:"regular", cheese:1 },
    { id:"200042", name:"豬柳漢堡", english:"Sausage McMuffin", category:"其他", kcal:361, protein:14.9, sodium:753, bun:"muffin", pork:1, cheese:1 },
    { id:"200162", name:"板燒雞腿飽", english:"GCB", category:"雞肉", kcal:363, protein:22.6, sodium:914, bun:"regular", chicken:1, gcbSauce:true, officialNoSauceId:"200198" },
    { id:"200199", name:"雙層板燒雞腿飽（走醬）", english:"Double GCB no sauce", category:"雞肉", kcal:408, protein:41.2, sodium:1365, bun:"regular", chicken:2, gcbSauce:false, officialNoSauce:true },
    { id:"200037", name:"雙層芝士孖堡", english:"Double Cheeseburger", category:"牛肉", kcal:427, protein:25.2, sodium:843, bun:"regular", beef:2, cheese:2, pickle:true, onion:true, inSauce:"漢堡醬（堡內份量未知）" },
    { id:"200043", name:"豬柳蛋漢堡", english:"Sausage McMuffin with Egg", category:"其他", kcal:427, protein:20.7, sodium:890, bun:"muffin", pork:1, egg:1, cheese:1 },
    { id:"200041", name:"脆辣雞腿飽", english:"McSpicy", category:"雞肉", kcal:461, protein:18.5, sodium:1094, bun:"regular", inSauce:"沙律醬（堡內份量未知）" },
    { id:"200197", name:"雙層板燒雞腿飽", english:"Double GCB", category:"雞肉", kcal:484, protein:41.4, sodium:1482, bun:"regular", chicken:2, gcbSauce:true, officialNoSauceId:"200199" },
    { id:"200035", name:"巨無霸", english:"Big Mac", category:"牛肉", kcal:496, protein:25.6, sodium:938, bun:"regular", beef:2, cheese:1, cheeseAssumption:true, pickle:true, onion:true, inSauce:"巨無霸醬（份量未知）" },
    { id:"200164", name:"芝士安格斯", english:"Angus Original", category:"牛肉", kcal:580, protein:34.8, sodium:988, bun:"regular", cheese:1 },
    { id:"200201", name:"Double Double 芝士孖堡", english:"Double Double Cheeseburger", category:"牛肉", kcal:614, protein:39.9, sodium:1076, bun:"regular", beef:4, cheese:2 },
    { id:"200163", name:"蘑菇安格斯", english:"Cheesy Champignon Angus", category:"牛肉", kcal:644, protein:36.2, sodium:1045, bun:"regular", cheese:1, inSauce:"蘑菇醬／漢堡醬（份量未知）" }
  ];

  const SAUCES = [
    { id:"200054", name:"茄汁", kcal:11, protein:0.2, sodium:94 },
    { id:"200050", name:"甜酸醬", kcal:59, protein:0.2, sodium:186 },
    { id:"200049", name:"辣芥末醬", kcal:70, protein:0.6, sodium:281 },
    { id:"200048", name:"燒烤醬", kcal:54, protein:0.4, sodium:302 },
    { id:"200006", name:"芝麻沙律汁", kcal:103, protein:0.6, sodium:318 },
    { id:"200005", name:"凱撒沙律汁", kcal:93, protein:0.2, sodium:320 }
  ];

  const MODELS = {
    beef: { label:"普通調味牛肉餅", source:"差分推算", type:"difference", values:{ kcal:[93.5,93.5], protein:[7.35,7.35], sodium:[116.5,116.5] }, note:"Double Double 與普通雙層芝士孖堡的差額除以兩塊；不適用安格斯牛肉。" },
    chickenSauced: { label:"板燒雞腿肉（含醬產品差分）", source:"差分推算", type:"difference", values:{ kcal:[121,121], protein:[18.8,18.8], sodium:[568,568] }, note:"Double GCB 減 GCB 的差額；其他配料假設相同。" },
    chickenPlain: { label:"板燒雞腿肉（走醬產品差分）", source:"差分推算", type:"difference", values:{ kcal:[118,118], protein:[18.6,18.6], sodium:[562,562] }, note:"Double GCB 走醬減 GCB 走醬的差額；其他配料假設相同。" },
    egg: { label:"雞蛋", source:"差分推算", type:"difference", values:{ kcal:[66,66], protein:[5.8,5.8], sodium:[137,137] }, note:"豬柳蛋漢堡與豬柳漢堡的差額；可能包括其他烹調差異。" },
    cheese: { label:"芝士一片", source:"海外／歷史參考", type:"overseas", values:{ kcal:[49,52], protein:[2.9,3], sodium:[187,235] }, note:"香港沒有現行獨立測量；按一片估算，款式及份量可能不同。" },
    halfCheese: { label:"半片芝士", source:"海外／歷史參考", type:"overseas", values:{ kcal:[25,25], protein:[1.5,1.5], sodium:[94,94] }, note:"低信心食材估算；魚柳包份量及香港實際配方未經官方獨立測量。" },
    bun: { label:"普通麵包", source:"海外／歷史參考", type:"overseas", values:{ kcal:[130,145], protein:[4,5], sodium:[180,240] }, note:"低信心海外食材模型；不同包款的香港麵包配方、層數和重量可能不同。" },
    muffin: { label:"英式鬆餅", source:"海外／歷史參考", type:"overseas", values:{ kcal:[130,150], protein:[4,5], sodium:[220,280] }, note:"海外參考；香港實際鬆餅份量未有獨立數據。" },
    pork: { label:"豬柳扒", source:"海外／歷史參考", type:"overseas", values:{ kcal:[160,180], protein:[7,8], sodium:[290,350] }, note:"低信心食材模型；香港配方未獨立測量。" },
    pickle: { label:"醃青瓜", source:"海外／歷史參考", type:"overseas", values:{ kcal:[0,2], protein:[0,0], sodium:[50,60] }, note:"低信心範圍；香港份量未獨立測量。" },
    onion: { label:"洋蔥", source:"海外／歷史參考", type:"overseas", values:{ kcal:[0,10], protein:[0,0], sodium:[0,5] }, note:"低信心範圍；香港份量未獨立測量。" },
    fish: { label:"炸魚柳", source:"海外／歷史參考", type:"overseas", values:{ kcal:[120,145], protein:[8,10], sodium:[170,230] }, note:"低信心海外食材模型，鈉也只保留估算範圍；香港配方未獨立測量。" },
    fishSauce: { label:"魚柳包沙律醬", source:"海外／歷史參考", type:"overseas", values:{ kcal:[30,55], protein:[0,1], sodium:[45,105] }, note:"低信心、未經香港官方獨立測量的食材模型；香港堡內份量未知。不可用獨立醬包數字代替，總數只作範圍試算。" },
    bigMacSauce: { label:"巨無霸醬", source:"未能估算", type:"unknown", values:{ kcal:null, protein:[0,1], sodium:null }, note:"香港漢堡內的份量和營養未公開；沒有可靠差分。" },
    burgerSauce: { label:"漢堡內醬汁", source:"未能估算", type:"unknown", values:{ kcal:null, protein:null, sodium:null }, note:"漢堡內用量未公開；不以獨立醬包份量代替。" }
  };

  const COMBOS = [
    { title:"走醬板燒雞腿飽＋漢堡飽", label:"兩個包", items:{ "200198":1, "200039":1 } },
    { title:"雙層芝士孖堡＋魚柳飽", label:"兩個包", items:{ "200037":1, "200038":1 } },
    { title:"芝士漢堡飽 × 2＋魚柳飽", label:"三個包", items:{ "200036":2, "200038":1 } },
    { title:"Double Double 芝士孖堡", label:"一個包", items:{ "200201":1 } }
  ];

  const state = {
    quantities:{}, sauceQuantities:{}, modifiers:{},
    targets:{ kcal:null, protein:null, sodium:null },
    profile:{ sex:"", age:null, weight:null, activity:"medium", weightChange:0, targetWeeks:12 },
    sort:"kcal", filter:"all", query:"", remember:false
  };
  const $ = (selector, root) => (root || document).querySelector(selector);
  const productById = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const nutrients = ["kcal","protein","sodium"];
  const nutrientLabels = { kcal:"熱量", protein:"蛋白質", sodium:"鈉" };
  const nutrientUnits = { kcal:"kcal", protein:"g", sodium:"mg" };

  function baseDailyKcal(profile) {
    const adult = Number.isInteger(profile.age) && profile.age >= 18;
    if (adult && (profile.sex === "male" || profile.sex === "female") && profile.activity) {
      const group = ADULT_ENERGY_REFERENCES.find((item) => profile.age <= item.maxAge);
      return group ? group[profile.sex][profile.activity] : null;
    }
    return null;
  }
  function weightGoalCalculation(profile) {
    const delta = profile.weightChange;
    const weeks = profile.targetWeeks;
    const deltaValid = Number.isFinite(delta) && Math.abs(delta) <= 300 && Math.abs(delta * 2 - Math.round(delta * 2)) < 1e-8;
    const weeksValid = Number.isInteger(weeks) && weeks >= 4 && weeks <= 52;
    const targetWeight = deltaValid && profile.weight !== null ? profile.weight + delta : null;
    const targetWeightValid = targetWeight === null || (targetWeight >= MIN_GOAL_WEIGHT && targetWeight <= MAX_GOAL_WEIGHT);
    let error = null;
    if (!deltaValid) error = "weight-change";
    else if (!weeksValid) error = "weeks";
    else if (!targetWeightValid) error = "target-weight";

    const baseKcal = baseDailyKcal(profile);
    const rawAdjustment = error === null ? delta * KCAL_PER_KG_CHANGE / (weeks * 7) : null;
    const capped = rawAdjustment !== null && Math.abs(rawAdjustment) > MAX_DAILY_KCAL_ADJUSTMENT;
    const adjustment = rawAdjustment === null ? null : Math.max(-MAX_DAILY_KCAL_ADJUSTMENT, Math.min(MAX_DAILY_KCAL_ADJUSTMENT, rawAdjustment));
    const unroundedTarget = baseKcal !== null && adjustment !== null ? baseKcal + adjustment : null;
    const roundedTarget = unroundedTarget === null ? null : Math.round(unroundedTarget / DAILY_KCAL_ROUNDING) * DAILY_KCAL_ROUNDING;
    const floorApplied = roundedTarget !== null && roundedTarget < MIN_DAILY_KCAL_TARGET;
    const kcal = roundedTarget === null ? null : Math.max(MIN_DAILY_KCAL_TARGET, roundedTarget);
    return { baseKcal, kcal, targetWeight, targetWeightValid, deltaValid, weeksValid, error, capped, floorApplied };
  }
  function dailyReferences() {
    const profile = state.profile;
    const adult = Number.isInteger(profile.age) && profile.age >= 18;
    const proteinMultiplier = PROTEIN_TARGET_G_PER_KG[profile.activity];
    return {
      kcal:weightGoalCalculation(profile).kcal,
      protein:adult && profile.weight !== null && Number.isFinite(proteinMultiplier) ? profile.weight * proteinMultiplier : null,
      sodium:adult ? 2000 : null
    };
  }
  function dailyShareText(key,range,reference) {
    if (range === null) {
      if (key === "protein" && reference !== null) return "每日目標 " + fmtNumber(reference) + " g · 比例未能估算（含未知值）";
      return (key === "protein" ? "目標比例" : "每日比例") + "：未能估算（含未知值）";
    }
    if (reference !== null) {
      const low = range[0] / reference * 100;
      const high = range[1] / reference * 100;
      const label = key === "protein" ? "每日目標 " + fmtNumber(reference) + " g · " : key === "kcal" ? "每日目標 " : "每日參考 ";
      if (Math.abs(range[1] - range[0]) < 0.0001) return label + " 約 " + Math.round(low) + "%";
      const lowPct = Math.floor(low + 1e-8);
      const highPct = Math.ceil(high - 1e-8);
      const percent = lowPct === highPct ? "約 " + Math.round((low + high) / 2) + "%" : "約 " + lowPct + "–" + highPct + "%";
      return label + " " + percent;
    }
    const profile = state.profile;
    if (Number.isInteger(profile.age) && profile.age < 18) return "成人參考只適用18歲以上";
    if (profile.age === null) return key === "kcal" ? "填寫資料看比例" : "輸入年齡看比例";
    if (key === "kcal") {
      if (profile.sex !== "male" && profile.sex !== "female") return "選擇性別看比例";
      if (!profile.activity) return "選擇活動量看比例";
      if (profile.age >= 65 && profile.activity === "high") return "來源未列此參考值";
      const goal = weightGoalCalculation(profile);
      if (goal.error === "weight-change") return "體重目標按 0.5 kg 調整";
      if (goal.error === "weeks") return "達標時間需為 4–52 星期";
      if (goal.error === "target-weight") return "目標體重需為 1–300 kg";
    }
    if (key === "protein" && profile.weight === null) return "輸入體重看比例";
    if (key === "protein" && !profile.activity) return "選擇活動量看比例";
    return "填寫資料看比例";
  }

  function validCounts(value, validIds) {
    const clean = {};
    if (!value || typeof value !== "object") return clean;
    for (const id of validIds) {
      const n = Number(value[id]);
      if (Number.isInteger(n) && n > 0 && n <= 20) clean[id] = n;
    }
    return clean;
  }
  function validTarget(value) {
    if (value === null || value === undefined || value === "") return null;
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 ? n : null;
  }
  function safeRead() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved || saved.version !== 1) return;
      state.quantities = validCounts(saved.quantities, PRODUCTS.map((p) => p.id));
      state.sauceQuantities = validCounts(saved.sauceQuantities, SAUCES.map((s) => s.id));
      state.modifiers = saved.modifiers && typeof saved.modifiers === "object" ? saved.modifiers : {};
      state.targets = {
        kcal:validTarget(saved.targets && saved.targets.kcal),
        protein:validTarget(saved.targets && saved.targets.protein),
        sodium:validTarget(saved.targets && saved.targets.sodium)
      };
      state.remember = true;
    } catch (_) { state.remember = false; }
  }
  function saveState() {
    if (!state.remember) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version:1, quantities:state.quantities, sauceQuantities:state.sauceQuantities,
        modifiers:state.modifiers, targets:state.targets
      }));
    } catch (_) { $("#remember-note").textContent = "本機儲存不可用；此頁仍可照常計算"; }
  }
  function count(map, id) { return Number(map[id] || 0); }
  function modifierState(id) {
    if (!state.modifiers[id]) state.modifiers[id] = {};
    return state.modifiers[id];
  }
  function valueRange(n) { return [n,n]; }
  function multiplyRange(range, n) { return range === null ? null : [range[0]*n,range[1]*n]; }
  function addRanges(a,b) { return a === null || b === null ? null : [a[0]+b[0],a[1]+b[1]]; }
  function subtractRange(base,delta) { return base === null || delta === null ? null : [base[0]-delta[1],base[1]-delta[0]]; }
  function fmtNumber(n) { return new Intl.NumberFormat("en-US",{ maximumFractionDigits:1 }).format(n); }
  function fmtRange(range) {
    if (range === null) return "未能估算";
    if (Math.abs(range[1]-range[0]) < 0.0001) return fmtNumber(range[0]);
    return fmtNumber(range[0]) + "–" + fmtNumber(range[1]);
  }
  function toTotals(source) {
    return { kcal:source.kcal === null ? null : valueRange(source.kcal), protein:source.protein === null ? null : valueRange(source.protein), sodium:source.sodium === null ? null : valueRange(source.sodium) };
  }
  function allModifierSpecs(product) {
    const bunModel = product.bun === "muffin" ? "muffin" : "bun";
    const specs = [{ key:"bun", label:"走麵包／鬆餅", model:bunModel, mode:"toggle", note:MODELS[bunModel].note }];
    if (product.beef) specs.push({ key:"beef", label:"普通牛肉餅份數變動", model:"beef", mode:"counter", maxRemove:product.beef, maxAdd:2, note:MODELS.beef.note });
    if (product.chicken) {
      const model = product.gcbSauce ? "chickenSauced" : "chickenPlain";
      specs.push({ key:"chicken", label:"板燒雞腿肉份數變動", model, mode:"counter", maxRemove:product.chicken, maxAdd:2, note:MODELS[model].note });
    }
    if (product.pork) specs.push({ key:"pork", label:"豬柳扒份數變動", model:"pork", mode:"counter", maxRemove:product.pork, maxAdd:1, note:MODELS.pork.note });
    if (product.egg) specs.push({ key:"egg", label:"雞蛋份數變動", model:"egg", mode:"counter", maxRemove:product.egg, maxAdd:1, note:MODELS.egg.note });
    if (product.cheese) {
      const assumption = product.cheeseAssumption ? "芝士份量按一片假設。" : "";
      specs.push({ key:"cheese", label:"芝士片份數變動", model:"cheese", mode:"counter", maxRemove:product.cheese, maxAdd:1, note:MODELS.cheese.note + assumption });
    }
    if (product.halfCheese) specs.push({ key:"halfCheese", label:"半片芝士份數變動", model:"halfCheese", mode:"counter", maxRemove:1, maxAdd:1, note:MODELS.halfCheese.note });
    if (product.pickle) specs.push({ key:"pickle", label:"走酸瓜", model:"pickle", mode:"toggle", note:MODELS.pickle.note });
    if (product.onion) specs.push({ key:"onion", label:"走洋蔥", model:"onion", mode:"toggle", note:MODELS.onion.note });
    if (product.fish) specs.push({ key:"fish", label:"走炸魚柳", model:"fish", mode:"toggle", note:MODELS.fish.note });
    if (product.inSauce) {
      const sauceModel = product.id === "200038" ? "fishSauce" : product.id === "200035" ? "bigMacSauce" : "burgerSauce";
      specs.push({ key:"inSauce", label:"走" + product.inSauce, model:sauceModel, mode:"toggle", note:MODELS[sauceModel].note });
    }
    return specs;
  }
  function productTotals(product) {
    const result = toTotals(product);
    const selected = modifierState(product.id);
    for (const spec of allModifierSpecs(product)) {
      const value = selected[spec.key];
      if (!value) continue;
      const model = MODELS[spec.model].values;
      for (const n of nutrients) {
        const ingredient = model[n];
        if (ingredient === null) result[n] = null;
        else if (spec.mode === "counter") {
          const delta = multiplyRange(ingredient,Math.abs(value));
          result[n] = value > 0 ? addRanges(result[n],delta) : subtractRange(result[n],delta);
        } else result[n] = subtractRange(result[n],ingredient);
      }
    }
    return result;
  }
  function blankTotals() { return { kcal:[0,0], protein:[0,0], sodium:[0,0] }; }
  function orderTotals(quantities,sauceQuantities,modifiers) {
    const savedMods = state.modifiers;
    if (modifiers) state.modifiers = modifiers;
    let total = blankTotals(), hasItems = false, estimated = false, unknown = false, itemCount = 0;
    for (const product of PRODUCTS) {
      const qty = count(quantities,product.id);
      if (!qty) continue;
      hasItems = true; itemCount += qty;
      const picked = modifierState(product.id);
      if (allModifierSpecs(product).some((spec) => !!picked[spec.key])) estimated = true;
      const perItem = productTotals(product);
      for (const n of nutrients) {
        total[n] = addRanges(total[n],multiplyRange(perItem[n],qty));
        if (perItem[n] === null) unknown = true;
      }
    }
    for (const sauce of SAUCES) {
      const qty = count(sauceQuantities,sauce.id);
      if (!qty) continue;
      hasItems = true; itemCount += qty;
      const per = toTotals(sauce);
      for (const n of nutrients) total[n] = addRanges(total[n],multiplyRange(per[n],qty));
    }
    if (modifiers) state.modifiers = savedMods;
    return { total,hasItems,estimated,unknown,itemCount };
  }
  function badge(type,text) { return '<span class="badge badge-' + type + '">' + text + '</span>'; }
  function fmtModel(values) {
    return "每份影響：熱量 " + fmtRange(values.kcal) + " kcal · 蛋白質 " + fmtRange(values.protein) + " g · 鈉 " + fmtRange(values.sodium) + " mg";
  }
  function renderProductCard(product) {
    const qty = count(state.quantities,product.id);
    const selected = modifierState(product.id);
    const specs = allModifierSpecs(product);
    const typeBadges = badge("official","香港官方整包");
    const variantBadge = product.officialNoSauce ? badge("official","官方走醬版本") : "";
    const sortValue = state.sort === "protein" ? product.protein : state.sort === "sodium" ? product.sodium : state.sort === "efficiency" ? product.protein/product.kcal : product.kcal;
    const modHtml = specs.map((spec) => {
      const model = MODELS[spec.model], current = selected[spec.key] || 0, active = !!current;
      const mark = badge(model.type === "difference" ? "difference" : model.type === "overseas" ? "overseas" : "unknown",model.source);
      let controls;
      if (spec.mode === "counter") {
        controls = '<div class="component-stepper" aria-label="' + spec.label + '"><button type="button" data-action="modifier" data-id="' + product.id + '" data-key="' + spec.key + '" data-delta="-1" aria-label="減少一份">−</button><output>' + (current > 0 ? "+" : "") + current + '</output><button type="button" data-action="modifier" data-id="' + product.id + '" data-key="' + spec.key + '" data-delta="1" aria-label="增加一份">+</button></div>';
      } else {
        controls = '<button type="button" class="toggle-button" data-action="toggle-modifier" data-id="' + product.id + '" data-key="' + spec.key + '" aria-pressed="' + (active ? "true" : "false") + '">' + (active ? "已選" : "試算") + '</button>';
      }
      return '<div class="modifier-row' + (active ? " active" : "") + '"><div class="modifier-label"><strong>' + spec.label + " " + mark + '</strong><small>' + fmtModel(model.values) + '</small><small>' + spec.note + '</small></div><div class="modifier-controls">' + controls + '</div></div>';
    }).join("");
    const noSauceHint = product.officialNoSauce ? '<p class="modifier-note">這是香港官方公布的走醬整包版本；計算直接用此款數字，沒有用醬包份量估算。</p>' : "";
    const customSummary = specs.length ? "自訂食材 · 含差分／海外參考" : "暫無可靠食材拆分";
    return '<article class="product-card" data-product-id="' + product.id + '" data-category="' + product.category + '" data-sort-value="' + sortValue + '">' +
      '<div class="product-main"><div class="product-name"><h3>' + product.name + '</h3><p>' + product.english + '</p><div class="product-badges">' + typeBadges + variantBadge + '</div></div>' +
      '<div class="stepper" aria-label="' + product.name + '數量"><button type="button" data-action="quantity" data-id="' + product.id + '" data-delta="-1" aria-label="減少' + product.name + '">−</button><output aria-live="polite">' + qty + '</output><button type="button" data-action="quantity" data-id="' + product.id + '" data-delta="1" aria-label="增加' + product.name + '">+</button></div></div>' +
      '<div class="nutrition-strip"><div class="nutrition-cell"><span>熱量</span><strong>' + fmtNumber(product.kcal) + '<small>kcal</small></strong></div><div class="nutrition-cell"><span>蛋白質</span><strong>' + fmtNumber(product.protein) + '<small>g</small></strong></div><div class="nutrition-cell"><span>鈉</span><strong>' + fmtNumber(product.sodium) + '<small>mg</small></strong></div></div>' +
      '<div class="product-bottom"><span class="per-serving">每個 · 官方完整包數值</span><span class="per-serving">營養只計此包</span></div>' +
      '<details class="product-details"><summary>' + customSummary + '</summary><div class="modifier-list">' + noSauceHint + modHtml + '</div></details></article>';
  }
  function filteredProducts() {
    const query = state.query.trim().toLowerCase();
    const items = PRODUCTS.filter((p) => (state.filter === "all" || p.category === state.filter) && (!query || (p.name + " " + p.english).toLowerCase().includes(query)));
    items.sort((a,b) => {
      if (state.sort === "protein") return b.protein-a.protein;
      if (state.sort === "sodium") return a.sodium-b.sodium;
      if (state.sort === "efficiency") return b.protein/b.kcal-a.protein/a.kcal;
      return a.kcal-b.kcal;
    });
    return items;
  }
  function renderProducts() {
    const openProducts = new Set(Array.from($("#product-list").querySelectorAll(".product-card details[open]"))
      .map((details) => details.closest(".product-card").dataset.productId));
    const items = filteredProducts();
    const list = $("#product-list");
    list.innerHTML = items.map(renderProductCard).join("");
    list.querySelectorAll(".product-card").forEach((card) => {
      const details = card.querySelector("details");
      if (details && openProducts.has(card.dataset.productId)) details.open = true;
    });
    $("#no-products").hidden = items.length > 0;
  }
  function renderSauces() {
    $("#sauce-list").innerHTML = SAUCES.map((sauce) => {
      const qty = count(state.sauceQuantities,sauce.id);
      return '<article class="sauce-card"><div><h3>' + sauce.name + '</h3><span class="badge badge-official">官方每份醬包</span><p class="nutrition-mini">' + sauce.kcal + " kcal · " + sauce.protein + " g 蛋白 · " + sauce.sodium + ' mg 鈉</p></div><div class="stepper" aria-label="' + sauce.name + '數量"><button type="button" data-action="sauce" data-id="' + sauce.id + '" data-delta="-1" aria-label="減少' + sauce.name + '">−</button><output>' + qty + '</output><button type="button" data-action="sauce" data-id="' + sauce.id + '" data-delta="1" aria-label="增加' + sauce.name + '">+</button></div></article>';
    }).join("");
  }
  function comboTotals(combo) { return orderTotals(combo.items,{},{}).total; }
  function renderCombos() {
    $("#combo-list").innerHTML = COMBOS.map((combo,index) => {
      const total = comboTotals(combo);
      const itemText = Object.entries(combo.items).map(([id,qty]) => qty + " × " + productById[id].name).join("　");
      return '<article class="combo-card"><span class="badge badge-official">' + combo.label + ' · 官方數據</span><h3>' + combo.title + '</h3><p class="combo-items">' + itemText + '</p><div class="combo-values"><div>熱量<strong>' + fmtRange(total.kcal) + '</strong></div><div>蛋白質<strong>' + fmtRange(total.protein) + ' g</strong></div><div>鈉<strong>' + fmtRange(total.sodium) + ' mg</strong></div></div><button type="button" class="apply-combo" data-action="combo" data-index="' + index + '">套用此組合</button></article>';
    }).join("");
  }
  function setMetricCard(key,range,reference) {
    const value = fmtRange(range);
    const share = dailyShareText(key,range,reference);
    return '<div class="total-card' + (range === null ? " uncertain" : "") + '"><div class="total-row"><span>' + nutrientLabels[key] + '</span><strong>' + value + (range === null ? "" : ' <small>' + nutrientUnits[key] + '</small>') + '</strong></div><small class="daily-share' + (range === null ? " uncertain" : "") + '">' + share + '</small></div>';
  }
  function targetMessage(key,range,target) {
    if (target === null || target === undefined) return "";
    if (range === null) return { text:nutrientLabels[key] + "：未能比較", className:"unknown" };
    const isProtein = key === "protein";
    const within = isProtein ? range[0] >= target : range[1] <= target;
    const beyond = isProtein ? range[1] < target : range[0] > target;
    if (within) return { text:nutrientLabels[key] + (isProtein ? "達到設定" : "低於上限"), className:"" };
    if (beyond) return { text:nutrientLabels[key] + (isProtein ? "低於設定" : "高於上限"), className:"" };
    return { text:nutrientLabels[key] + "估算範圍跨過設定值", className:"estimated" };
  }
  function renderTotals() {
    const summary = orderTotals(state.quantities,state.sauceQuantities);
    const references = dailyReferences();
    renderWeightGoalSummary();
    $("#item-count").textContent = summary.itemCount ? summary.itemCount + " 份" : "未選包類";
    $("#totals").innerHTML = nutrients.map((key) => setMetricCard(key,summary.total[key],references[key])).join("");
    const statuses = summary.hasItems ? nutrients.map((key) => targetMessage(key,summary.total[key],state.targets[key])).filter(Boolean) : [];
    if (summary.estimated && summary.hasItems) statuses.push({ text:"含食材估算", className:"estimated" });
    else if (summary.hasItems) statuses.push({ text:"官方完整包數據加總", className:"" });
    if (summary.unknown && summary.hasItems) statuses.push({ text:"有未知項目；不是零", className:"unknown" });
    $("#target-status").innerHTML = statuses.map((s) => '<span class="target-pill ' + s.className + '">' + s.text + '</span>').join("");
  }
  function renderRememberState() {
    $("#remember-choice").checked = state.remember;
    $("#remember-note").textContent = state.remember ? "只記點餐及今餐目標；個人資料不會儲存" : "預設不儲存；開啟只記點餐及今餐目標";
  }
  function renderWeightGoalSummary() {
    const goal = weightGoalCalculation(state.profile);
    const parts = [];
    if (goal.error === "weight-change") parts.push("體重目標按 0.5 kg 調整");
    else {
      if (goal.targetWeight !== null && goal.targetWeightValid) parts.push("目標體重 " + fmtNumber(goal.targetWeight) + " kg");
      if (goal.error === "weeks") parts.push("達標時間需為 4–52 星期");
      else if (goal.error === "target-weight") parts.push("目標體重需為 1–300 kg");
      else if (goal.kcal !== null) parts.push("每日熱量目標 " + fmtNumber(goal.kcal) + " kcal");
      if (goal.capped) parts.push("需延長達標時間");
      if (goal.floorApplied) parts.push("已限制最低熱量");
    }
    const output = $("#weight-goal-summary");
    output.textContent = parts.join(" · ");
    output.hidden = parts.length === 0;
  }
  function renderAll() { renderProducts(); renderSauces(); renderTotals(); renderRememberState(); }
  function changeQuantity(map,id,delta) {
    const next = Math.max(0,Math.min(20,count(map,id)+delta));
    if (next) map[id] = next;
    else delete map[id];
  }
  function setModifier(productId,key,value) {
    const product = productById[productId], spec = allModifierSpecs(product).find((item) => item.key === key);
    if (!spec) return;
    const picked = modifierState(productId);
    if (spec.mode === "counter") {
      const next = Number(picked[key] || 0) + value;
      if (next < -spec.maxRemove || next > spec.maxAdd) return;
      if (next === 0) delete picked[key];
      else picked[key] = next;
    } else if (picked[key]) delete picked[key];
    else picked[key] = true;
  }
  function clearOrder() {
    state.quantities = {}; state.sauceQuantities = {}; state.modifiers = {};
    state.targets = { kcal:null, protein:null, sodium:null };
    $("#target-kcal").value = ""; $("#target-protein").value = ""; $("#target-sodium").value = "";
    if (!state.remember) { try { localStorage.removeItem(STORAGE_KEY); } catch (_) {} }
    renderAll(); saveState();
  }
  function applyCombo(index) {
    const combo = COMBOS[index];
    if (!combo) return;
    state.quantities = Object.assign({},combo.items); state.sauceQuantities = {}; state.modifiers = {};
    renderAll(); saveState();
    $("#menu-title").scrollIntoView({ behavior:"smooth", block:"start" });
  }
  function setTarget(key,raw) { state.targets[key] = validTarget(raw); renderTotals(); saveState(); }
  function setProfile(key,raw) {
    if (key === "sex" || key === "activity") state.profile[key] = raw;
    else if (raw === "") state.profile[key] = null;
    else if (key === "weightChange") {
      const value = Number(raw);
      state.profile.weightChange = Number.isFinite(value) && Math.abs(value) <= 300 && Math.abs(value * 2 - Math.round(value * 2)) < 1e-8 ? value : null;
    }
    else if (key === "targetWeeks") {
      const value = Number(raw);
      state.profile.targetWeeks = Number.isInteger(value) && value >= 4 && value <= 52 ? value : null;
    }
    else {
      const value = Number(raw);
      const max = key === "age" ? 120 : 300;
      state.profile[key] = Number.isFinite(value) && value >= 1 && value <= max && (key !== "age" || Number.isInteger(value)) ? value : null;
    }
    renderTotals();
  }
  function bindEvents() {
    document.addEventListener("click",(event) => {
      const filter = event.target.closest("[data-filter]");
      if (filter) {
        state.filter = filter.dataset.filter;
        document.querySelectorAll("[data-filter]").forEach((el) => {
          const active = el === filter; el.classList.toggle("active",active); el.setAttribute("aria-pressed",String(active));
        });
        renderProducts(); return;
      }
      const sort = event.target.closest("[data-sort]");
      if (sort) {
        state.sort = sort.dataset.sort;
        document.querySelectorAll("[data-sort]").forEach((el) => el.classList.toggle("selected",el === sort));
        renderProducts(); return;
      }
      const action = event.target.closest("[data-action]");
      if (!action) return;
      const type = action.dataset.action;
      if (type === "quantity") changeQuantity(state.quantities,action.dataset.id,Number(action.dataset.delta));
      if (type === "sauce") changeQuantity(state.sauceQuantities,action.dataset.id,Number(action.dataset.delta));
      if (type === "modifier") setModifier(action.dataset.id,action.dataset.key,Number(action.dataset.delta));
      if (type === "toggle-modifier") setModifier(action.dataset.id,action.dataset.key,0);
      if (type === "combo") { applyCombo(Number(action.dataset.index)); return; }
      renderAll(); saveState();
    });
    $("#search-products").addEventListener("input",(event) => { state.query = event.target.value; renderProducts(); });
    $("#reset-order").addEventListener("click",clearOrder);
    $("#target-kcal").addEventListener("input",(event) => setTarget("kcal",event.target.value));
    $("#target-protein").addEventListener("input",(event) => setTarget("protein",event.target.value));
    $("#target-sodium").addEventListener("input",(event) => setTarget("sodium",event.target.value));
    $("#profile-sex").addEventListener("change",(event) => setProfile("sex",event.target.value));
    $("#profile-age").addEventListener("input",(event) => setProfile("age",event.target.value));
    $("#profile-weight").addEventListener("input",(event) => setProfile("weight",event.target.value));
    $("#profile-activity").addEventListener("change",(event) => setProfile("activity",event.target.value));
    $("#profile-weight-change").addEventListener("input",(event) => setProfile("weightChange",event.target.value));
    $("#profile-target-weeks").addEventListener("input",(event) => setProfile("targetWeeks",event.target.value));
    $("#remember-choice").addEventListener("change",(event) => {
      state.remember = event.target.checked;
      if (state.remember) saveState();
      else { try { localStorage.removeItem(STORAGE_KEY); } catch (_) {} }
      renderRememberState();
    });
  }
  function init() {
    safeRead();
    $("#target-kcal").value = state.targets.kcal === null ? "" : state.targets.kcal;
    $("#target-protein").value = state.targets.protein === null ? "" : state.targets.protein;
    $("#target-sodium").value = state.targets.sodium === null ? "" : state.targets.sodium;
    renderCombos(); bindEvents(); renderAll();
    if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  }
  init();
})();
