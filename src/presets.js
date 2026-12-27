/**
 * SynBench 三套电商站内搜索同义词与零结果查询预设 + 标准/异常搜索日志 CSV 样本。
 */
export const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'buy', 'shop', 'best', 'new', 'sale', 'free', 'a', 'an', 'of', 'to', 'in', 'on',
]);

export const PRESETS = [
  {
    id: 'apparel-dtc',
    labelEn: 'Apparel & Footwear',
    labelZh: '服饰鞋履独立站',
    storeName: 'Alder Street Apparel',
    aovUsd: 82,
    searchCvrPct: 3.1,
    testQueries: ['trainers', 'tee shirt', 'hoody', 'sweatpants', 'raincoat'],
    activeQuery: 'trainers',
    catalog: [
      { sku: 'SNK-01', title: 'Canvas Low Sneaker', tags: 'shoes footwear low' },
      { sku: 'TEE-04', title: 'Heavyweight Cotton T-Shirt', tags: 'top jersey crew' },
      { sku: 'HDY-09', title: 'Loopback Pullover Hoodie', tags: 'fleece outer warm' },
      { sku: 'JGR-12', title: 'Tapered Fleece Joggers', tags: 'pants lounge bottom' },
      { sku: 'SHL-07', title: 'Seam-Sealed Rain Jacket', tags: 'coat waterproof shell' },
    ],
    groups: [
      { id: 'sg-sneaker', primary: 'sneaker', terms: 'sneakers, trainers, tennis shoes, kicks', monthlyVolume: 1840, enabled: true },
      { id: 'sg-tee', primary: 't-shirt', terms: 't-shirt, tee, tee shirt, tshirt', monthlyVolume: 2350, enabled: true },
      { id: 'sg-hoodie', primary: 'hoodie', terms: 'hoodie, hoody, hooded sweatshirt', monthlyVolume: 1420, enabled: true },
      { id: 'sg-joggers', primary: 'joggers', terms: 'joggers, sweatpants, track pants', monthlyVolume: 910, enabled: true },
      { id: 'sg-jacket', primary: 'rain jacket', terms: 'rain jacket, raincoat, waterproof shell', monthlyVolume: 620, enabled: true },
    ],
  },
  {
    id: 'home-goods',
    labelEn: 'Home & Furniture',
    labelZh: '家居家具独立站',
    storeName: 'Kiln & Linen Home',
    aovUsd: 248,
    searchCvrPct: 1.7,
    testQueries: ['couch', 'comforter', 'bedside table', 'carpet', 'bar stool'],
    activeQuery: 'couch',
    catalog: [
      { sku: 'SOF-03', title: 'Three-Seat Linen Sofa', tags: 'living seating fabric' },
      { sku: 'DUV-08', title: 'Washed percale Duvet Insert', tags: 'bedding sleep down' },
      { sku: 'NST-11', title: 'Solid Oak Nightstand', tags: 'bedroom drawer wood' },
      { sku: 'RUG-05', title: 'Hand-Tufted Wool Rug', tags: 'floor woven area' },
      { sku: 'STL-02', title: 'Walnut Counter Barstool', tags: 'kitchen seat island' },
    ],
    groups: [
      { id: 'hg-sofa', primary: 'sofa', terms: 'sofa, couch, settee, loveseat', monthlyVolume: 1290, enabled: true },
      { id: 'hg-duvet', primary: 'duvet', terms: 'duvet, comforter, quilt insert', monthlyVolume: 840, enabled: true },
      { id: 'hg-nightstand', primary: 'nightstand', terms: 'nightstand, bedside table, end table', monthlyVolume: 670, enabled: true },
      { id: 'hg-rug', primary: 'rug', terms: 'rug, carpet, floor runner', monthlyVolume: 1120, enabled: true },
      { id: 'hg-stool', primary: 'barstool', terms: 'barstool, bar stool, counter stool', monthlyVolume: 480, enabled: true },
    ],
  },
  {
    id: 'cycling-gear',
    labelEn: 'Cycling & Outdoor',
    labelZh: '骑行户外装备站',
    storeName: 'Ridgeway Bike Supply',
    aovUsd: 116,
    searchCvrPct: 2.5,
    testQueries: ['torch', 'bidon', 'pocket tool', 'bike bag', 'mudguard'],
    activeQuery: 'torch',
    catalog: [
      { sku: 'LMP-10', title: 'Rechargeable LED Headlamp', tags: 'light beam trail' },
      { sku: 'FLK-06', title: 'Insulated Squeeze Water Bottle', tags: 'hydration drink' },
      { sku: 'MTL-03', title: '12-Bit Alloy Multitool', tags: 'repair wrench hex' },
      { sku: 'PNR-14', title: 'Waterproof Rack Pannier', tags: 'commute cargo pack' },
      { sku: 'FND-09', title: 'Clip-On Gravel Fender', tags: 'wheel splash guard' },
    ],
    groups: [
      { id: 'cg-lamp', primary: 'headlamp', terms: 'headlamp, torch, bike light', monthlyVolume: 960, enabled: true },
      { id: 'cg-bottle', primary: 'water bottle', terms: 'water bottle, bidon, cycling flask', monthlyVolume: 710, enabled: true },
      { id: 'cg-tool', primary: 'multitool', terms: 'multitool, pocket tool, hex tool', monthlyVolume: 540, enabled: true },
      { id: 'cg-bag', primary: 'pannier', terms: 'pannier, bike bag, rack bag', monthlyVolume: 490, enabled: true },
      { id: 'cg-fender', primary: 'fender', terms: 'fender, mudguard, splash guard', monthlyVolume: 430, enabled: true },
    ],
  },
];

export const CLEAN_CSV_SAMPLE = [
  'query,monthly_searches,results_count,clicks,synonym_target,redirect_url,group_id,notes',
  'trainers,1840,0,12,sneakers,/collections/sneakers,sg-sneaker,UK buyer term',
  'kicks,420,0,4,sneakers,/collections/sneakers,sg-sneaker,Streetwear alias',
  'tee shirt,2350,1,41,t-shirt,/collections/tees,sg-tee,Spaced spelling',
  'tshirt,980,0,9,t-shirt,/collections/tees,sg-tee,Collapsed spelling',
  'hoody,1420,0,18,hoodie,/collections/hoodies,sg-hoodie,Alt suffix',
  'sweatpants,910,2,27,joggers,/collections/joggers,sg-joggers,US alias',
  'raincoat,620,1,16,rain jacket,/collections/outerwear,sg-jacket,Weather intent',
  'couch,1290,0,8,sofa,/collections/sofas,hg-sofa,Home alias',
].join('\n');

export const ISSUE_CSV_SAMPLE = [
  'query,monthly_searches,results_count,clicks,synonym_target,redirect_url,group_id,notes',
  'sneekers,640,0,0,,,sg-none,Zero results unmapped',
  'trainers,510,0,2,sneakers,/collections/sneakers,sg-a,First mapping',
  'trainers,220,0,1,runners,/collections/running,sg-b,Duplicate conflict',
  'best,1900,88,5,sale,,sg-stop,Stopword pollution',
  'promo,310,0,0,discount,javascript:alert(1),sg-bad,Unsafe redirect',
  '=HYPERLINK("http://x"),40,0,0,,,sg-f,Formula risk',
  'order jane@example.com,12,0,0,,,sg-pii,Email inside query',
  ',85,0,0,,,sg-miss,Missing query term',
].join('\n');
