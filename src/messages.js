'use strict';
/** Engine-side strings (logs, notes, generated README). */
const TABLE = {
  'dialog.pickFiles': ['选择车包', 'Choose vehicle packs', 'Alege pachete de vehicule'],
  'dialog.packs': ['车包', 'Vehicle packs', 'Pachete de vehicule'],
  'dialog.all': ['全部文件', 'All files', 'Toate fișierele'],
  'dialog.pickFolder': ['选择包含 dlc.rpf 的文件夹', 'Choose a folder containing dlc.rpf', 'Alege dosarul care conține dlc.rpf'],
  'dialog.pickOutput': ['选择输出目录', 'Choose output folder', 'Alege dosarul de destinație'],

  'stage.read': ['读取输入…', 'Reading input…', 'Se citesc fișierele…'],
  'stage.extracted': ['解压完成', 'Extracted', 'Extragere finalizată'],
  'stage.parse': ['解析 {name}', 'Parsing {name}', 'Se analizează {name}'],
  'stage.conflicts': ['检查冲突…', 'Checking conflicts…', 'Se verifică dacă există conflicte…'],
  'stage.write': ['写入资源…', 'Writing resource…', 'Se scrie resursa…'],
  'stage.zip': ['打包 zip…', 'Writing zip…', 'Se creează arhiva ZIP…'],
  'stage.done': ['完成', 'Done', 'Conversie finalizată'],

  'log.extract': ['解压 {name}', 'Extracting {name}', 'Se extrage {name}'],
  'log.found': ['发现 {n} 个 RPF，识别出 {m} 个车包', 'Found {n} RPF file(s), {m} pack(s) detected', 'Fișiere RPF găsite: {n}. Pachete detectate: {m}.'],
  'log.gen9skip': ['跳过 {n} 个 Enhanced 车包（Gen9 无法在 FiveM 加载）', 'Skipped {n} Enhanced pack(s) — Gen9 assets cannot load in FiveM', 'Pachete Enhanced omise: {n}. FiveM nu poate încărca resurse Gen9.'],
  'log.gen9only': ['只有 Enhanced 资源，FiveM 可能无法加载', 'Enhanced assets only — FiveM will likely refuse them', 'Există doar resurse Enhanced. Este posibil ca FiveM să nu le poată încărca.'],
  'log.unit': ['{unit}：{models} 个模型、{metas} 份 meta、{veh} 台车', '{unit}: {models} model(s), {metas} meta(s), {veh} vehicle(s)', '{unit} — modele: {models}, fișiere meta: {metas}, vehicule: {veh}'],
  'log.emptyUnit': ['{unit}：空占位包，跳过', '{unit}: empty placeholder, skipped', '{unit} este un pachet gol și a fost omis.'],
  'log.kitConflict': ['套件 id {id} 冲突，{unit} 改为 {next}', 'Kit id {id} collides — {unit} renumbered to {next}', 'ID-ul {id} este deja folosit. Noul ID pentru {unit} este {next}.'],
  'log.skipMeta': ['跳过 {name}（FiveM 无对应 data_file 类型）', 'Skipping {name} (no matching FiveM data_file type)', 'Fișierul {name} a fost omis deoarece nu are un tip data_file corespunzător în FiveM.'],
  'log.skipLayout': ['跳过 vehiclelayouts.meta（{n} 个布局，原版副本）', 'Skipping vehiclelayouts.meta ({n} layouts, stock copy)', 'Am omis vehiclelayouts.meta, o copie a fișierului original cu {n} configurații.'],
  'log.zipDone': ['zip 已生成：{name}', 'zip written: {name}', 'Arhivă ZIP creată: {name}'],

  'note.gen9mixed': [
    '检测到增强版（Gen9/E&E）与 Legacy（Gen8）双份，已只用 Legacy——FiveM 跑的是原版引擎，Gen9 资源会报 Invalid fixup',
    'Both Enhanced (Gen9/E&E) and Legacy (Gen8) packs present — Legacy used only. FiveM runs the original engine; Gen9 assets fail with "Invalid fixup".',
    'Pachetul conține atât versiunea Enhanced (Gen9/E&E), cât și Legacy (Gen8). Am folosit doar Legacy deoarece resursele Gen9 provoacă eroarea „Invalid fixup” în FiveM.',
  ],
  'note.gen9only': [
    '⚠ 只有增强版（Gen9/E&E）资源：FiveM 基于原版引擎，这些模型会被拒绝加载（Invalid fixup）。请改用包内的 Legacy 版本',
    '⚠ Enhanced (Gen9/E&E) assets only: FiveM runs the original engine and will reject these models (Invalid fixup). Use the Legacy copy from the same pack.',
    '⚠ Pachetul conține doar resurse Enhanced (Gen9/E&E). FiveM nu poate încărca aceste modele (Invalid fixup). Folosește versiunea Legacy.',
  ],
  'note.emptyUnit': ['`{unit}` 是空占位包（无模型、无 meta），已跳过', '`{unit}` is an empty placeholder (no models, no metas) — skipped', 'Am omis pachetul `{unit}` deoarece nu conține modele sau fișiere meta.'],
  'note.renamed': ['两个车包同名，后者改名为 `{name}`', 'Two packs share a name — the latter is now `{name}`', 'Două pachete au același nume. Al doilea a fost redenumit `{name}`.'],
  'note.kitConflict': ['套件 id 撞号：`{unit}` 的 {from} → {to}（自动让号）', 'Kit id collision: `{unit}` {from} → {to} (auto-renumbered)', 'ID de kit duplicat pentru `{unit}`. Am schimbat automat ID-ul din {from} în {to}.'],
  'note.modelDup': ['模型名重复：`{model}` 同时出现在 {a} 与 {b}', 'Duplicate model name `{model}` in both {a} and {b}', 'Modelul `{model}` apare atât în {a}, cât și în {b}.'],
  'note.noVehicles': ['`{unit}` 没有 vehicles.meta，模型不会被注册成车', '`{unit}` has no vehicles.meta — its models will not register as vehicles', 'Din `{unit}` lipsește vehicles.meta. Modelele nu vor fi înregistrate ca vehicule.'],
  'note.kitsEnabled': ['已把 `{unit}` 的改装套件接到 {kit}', 'Wired `{unit}` to its bundled kit {kit}', 'Am activat kitul inclus {kit} pentru `{unit}`.'],
  'note.modelFileDup': ['模型文件重名：保留 {a}，忽略 {b}', 'Duplicate model file: kept {a}, ignored {b}', 'Fișier de model duplicat. Am păstrat {a} și am ignorat {b}.'],
  'note.layoutSkip': [
    '跳过 `{unit}` 的 vehiclelayouts.meta：它是原版完整副本（{n} 个布局），加载会覆盖游戏基础布局',
    'Skipped `{unit}` vehiclelayouts.meta: it is a full stock copy ({n} layouts) and would override the base game layouts',
    'Am omis vehiclelayouts.meta din `{unit}`. Este o copie completă a fișierului original și ar suprascrie configurațiile jocului ({n} în total).',
  ],

  'err.noInput': ['输入不存在：{p}', 'Input not found: {p}', 'Nu am găsit fișierul sau dosarul: {p}'],
  'err.noRpf': ['没有找到任何 .rpf 文件', 'No .rpf file found', 'Nu am găsit niciun fișier .rpf.'],
  'err.nothing': ['车包里没有任何可转换内容', 'The pack contains nothing convertible', 'Pachetul nu conține fișiere care pot fi convertite.'],
  'err.zip': ['zip 打包失败：{e}', 'zip failed: {e}', 'Nu am putut crea arhiva ZIP: {e}'],

  'readme.by': ['由 Forge 从 GTA V 单机 add-on 车包自动转换。', 'Generated by Forge from a GTA V add-on vehicle pack.', 'Resursă generată de Forge dintr-un pachet de vehicule suplimentare pentru GTA V.'],
  'readme.install': ['安装', 'Install', 'Instalare'],
  'readme.step1': ['1. 整个文件夹放进 `resources/`（建议 `resources/[vehicles]/`）。', '1. Drop this folder into `resources/` (e.g. `resources/[vehicles]/`).', '1. Copiază întregul dosar în `resources/` (de exemplu, în `resources/[vehicles]/`).'],
  'readme.step2': ['2. `server.cfg` 加一行：', '2. Add one line to `server.cfg`:', '2. Adaugă următoarea linie în `server.cfg`:'],
  'readme.vehicles': ['车辆', 'Vehicles', 'Vehicule'],
  'readme.name': ['模型名', 'Model', 'Model'],
  'readme.source': ['来源', 'Source', 'Sursă'],
  'readme.audio': ['音频', 'Audio', 'Sunet'],
  'readme.layout': ['布局', 'Layout', 'Configurație'],
  'readme.contents': ['内容', 'Contents', 'Conținut'],
  'readme.models': ['模型 {n} 个：{size}', '{n} model(s): {size}', 'Modele: {n} ({size})'],
  'readme.metas': ['meta {n} 份', '{n} meta file(s)', 'Fișiere meta: {n}'],
  'readme.dropped': ['已丢弃单机专用文件：content.xml、setup2.xml、lang 语言占位包、dlctext.meta', 'Single-player only files dropped: content.xml, setup2.xml, lang packs, dlctext.meta', 'Fișiere omise, folosite doar în modul solo: content.xml, setup2.xml, pachetele de limbă și dlctext.meta'],
  'readme.notes': ['转换记录', 'Conversion log', 'Jurnal de conversie'],
  'readme.caveats': ['注意', 'Notes', 'Observații'],
  'readme.caveat1': ['车名以数字开头时多数框架可正常刷出；个别脚本的 `/car` 前缀匹配会失灵，用哈希或改名。', 'Model names starting with a digit work in most frameworks; a few `/car` prefix matchers fail — use the hash or rename.', 'Majoritatea sistemelor acceptă nume de modele care încep cu o cifră. Dacă un script nu recunoaște numele la comanda `/car`, folosește valoarea hash sau redenumește modelul.'],
  'readme.caveat2': ['若原包声明禁止二次分发，模型仅限本服使用。', 'If the original pack forbids redistribution, keep these models on your own server only.', 'Dacă autorul pachetului interzice redistribuirea, folosește modelele doar pe serverul tău.'],
};

const LANGS = ['zh', 'en', 'ro'];

function t(lang, key, vars) {
  const row = TABLE[key];
  if (!row) return key;
  let s = row[LANGS.indexOf(lang)] || row[0];
  if (vars) {
    for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k]));
  }
  return s;
}

function make(lang) {
  return (key, vars) => t(lang, key, vars);
}

module.exports = { t, make, TABLE, LANGS };
