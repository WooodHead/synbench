export default {
  slug: 'ecommerce-search-synonyms-and-zero-result-query-revenue-guide',
  titleEn: 'Ecommerce Search Synonyms & Zero-Result Query Revenue Loss Guide (2026)',
  titleZh: '独立站站内搜索同义词与零结果查询流失营收测算指南（2026）',
  descEn: 'Map shopper vocabulary to catalog titles, eliminate dead-end zero-result searches, and calculate monthly lost orders and annual recovered revenue across apparel, home, and gear catalogs.',
  descZh: '把买家口语搜索词与商品标题正确对应，减少“未找到商品”死角页面，并测算服饰、家居与户外独立站的月度流失订单与年度救回营收。',
  htmlEn: `
<p>Shoppers who touch your storefront search bar carry markedly higher purchase intent than casual social visitors—yet most independent catalogs lose real revenue every week to simple vocabulary gaps. A British shopper types <em>trainers</em> while your title says <em>Canvas Low Sneaker</em>. A homebuyer searches <em>couch</em> while your furniture spec lists <em>Three-Seat Linen Sofa</em>. A cyclist enters <em>bidon</em> or <em>torch</em> while your SKU reads <em>Water Bottle</em> or <em>Headlamp</em>. Without well-structured synonym rules, every mismatch hits a bare zero-result wall and pushes ready buyers back to Google.</p>
<p>This guide explains how to model zero-result query leakage transparently using your own search volume, average order value (AOV), and site-search conversion rate (CVR), compare three high-value industry synonym sets, and separate clean multi-way synonyms from risky broad terms that drag irrelevant products to page one.</p>

<h2>1. Why Zero-Result Searches Hurt More Than High Bounce Rates</h2>
<p>According to <a href="https://baymard.com/research/ecommerce-search" target="_blank" rel="noopener">Baymard Institute ecommerce search usability benchmarks</a> and <a href="https://www.nngroup.com/articles/search-and-you-may-find/" target="_blank" rel="noopener">Nielsen Norman Group search behavior research</a>, on-site searchers expect natural everyday language—including regional English variants, hyphenless spellings, and common abbreviations. When search returns zero hits, shoppers rarely guess your internal merchandising vocabulary; they assume the item is out of stock and exit.</p>
<table>
<thead><tr><th>Shopper Query Pattern</th><th>Typical Catalog Title</th><th>Root Cause</th><th>Recommended Fix</th></tr></thead>
<tbody>
<tr><td>trainers / kicks</td><td>Canvas Low Sneaker</td><td>US vs UK dialect gap</td><td>Multi-way synonym group</td></tr>
<tr><td>tee shirt / tshirt</td><td>Heavyweight Cotton T-Shirt</td><td>Spacing &amp; hyphen drift</td><td>Synonym + compact alias</td></tr>
<tr><td>couch / loveseat</td><td>Three-Seat Linen Sofa</td><td>Household alias gap</td><td>Curated home synonym set</td></tr>
<tr><td>bidon / cycling flask</td><td>Insulated Squeeze Bottle</td><td>Niche hobby jargon</td><td>Specialty gear alias group</td></tr>
<tr><td>sneekers / hoody</td><td>Sneaker / Hoodie</td><td>Minor spelling variant</td><td>Targeted typo synonym</td></tr>
</tbody>
</table>

<h2>2. Estimating Monthly Lost Revenue Without Guesswork</h2>
<p>Use conservative, verifiable store metrics before pitching a search overhaul or buying a pricey recurring plugin. Multiply unmapped zero-result monthly query volume by your baseline search CVR and net AOV—referencing <a href="https://www.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs" target="_blank" rel="noopener">SBA small-business revenue modeling guides</a> and <a href="https://developers.google.com/search/docs/appearance/structured-data/product" target="_blank" rel="noopener">Google product catalog clarity guidance</a> so internal reports stay grounded:</p>
<table>
<thead><tr><th>Vertical Benchmark</th><th>Monthly Unmapped Queries</th><th>Est. Search CVR</th><th>Typical AOV</th><th>Lost Revenue / Month</th></tr></thead>
<tbody>
<tr><td>Apparel &amp; Footwear DTC</td><td>2,400</td><td>3.1%</td><td>$82</td><td><strong>$6,101 / mo</strong></td></tr>
<tr><td>Home &amp; Furniture Store</td><td>1,650</td><td>1.7%</td><td>$248</td><td><strong>$6,956 / mo</strong></td></tr>
<tr><td>Cycling &amp; Outdoor Gear</td><td>1,180</td><td>2.5%</td><td>$116</td><td><strong>$3,422 / mo</strong></td></tr>
<tr><td>Small Specialty Shop</td><td>450</td><td>2.2%</td><td>$64</td><td><strong>$634 / mo</strong></td></tr>
</tbody>
</table>
<p>Even if only half of those rescued searches find a suitable match, fixing the top ten synonym pairs often recovers more annual contribution than changing checkout button colors or adding pop-up banners.</p>

<h2>3. Multi-Way vs One-Way Synonym Strategy</h2>
<p>Both <a href="https://help.shopify.com/en/manual/online-store/search-and-discovery/synonyms" target="_blank" rel="noopener">Shopify Search &amp; Discovery synonym documentation</a> and <a href="https://www.algolia.com/doc/guides/managing-results/optimize-search-results/adding-synonyms/in-depth/synonyms/" target="_blank" rel="noopener">Algolia synonym best practices</a> stress distinguishing symmetrical groups from directional mappings. Symmetrical groups work cleanly for exact equivalents (<em>sofa ↔ couch</em>), whereas overly broad groupings pull accessories or unrelated SKUs ahead of core products.</p>
<table>
<thead><tr><th>Rule Type</th><th>Behavior</th><th>Safe Example</th><th>Common Pitfall</th></tr></thead>
<tbody>
<tr><td>Multi-way synonym</td><td>Every term returns all others</td><td>hoodie, hoody, hooded sweatshirt</td><td>Adding broad word like “top”</td></tr>
<tr><td>One-way redirect</td><td>Specific query goes to collection</td><td>gift guide → /collections/gifts</td><td>Linking to deleted URL or HTTP</td></tr>
<tr><td>Spelling variant</td><td>Fixes repeat log typos</td><td>tshirt, tee shirt → t-shirt</td><td>Adding 1–2 char fragments</td></tr>
<tr><td>Regional alias</td><td>Bridges US/UK/AU phrasing</td><td>fender, mudguard → splash guard</td><td>Putting term in 2 separate sets</td></tr>
</tbody>
</table>

<h2>4. High-Impact Terms Worth Auditing First</h2>
<p>Export the trailing 30 to 90 days of search queries from <a href="https://support.google.com/analytics/answer/9216061" target="_blank" rel="noopener">GA4 site search tracking</a>, <a href="https://woocommerce.com/products/woocommerce-product-search/" target="_blank" rel="noopener">WooCommerce Product Search</a>, or <a href="https://apps.shopify.com/doofinder" target="_blank" rel="noopener">Doofinder search analytics</a>, and sort strictly by <code>results_count = 0</code> descending by monthly volume. Fixing the top 20 unmapped queries typically clears 60%–75% of real zero-result traffic without touching theme templates.</p>
<table>
<thead><tr><th>Priority Tier</th><th>Monthly Searches</th><th>Action Window</th><th>Review Cadence</th></tr></thead>
<tbody>
<tr><td>Tier 1: Critical gaps</td><td>250+ searches / mo</td><td>Map within 48 hours</td><td>Verify post-fix CTR weekly</td></tr>
<tr><td>Tier 2: High intent</td><td>50 – 249 searches / mo</td><td>Batch map every Friday</td><td>Check collision log monthly</td></tr>
<tr><td>Tier 3: Long tail</td><td>10 – 49 searches / mo</td><td>Review quarterly</td><td>Prune seasonal discontinued terms</td></tr>
<tr><td>Tier 4: Noise / spam</td><td>Bots, emails, order IDs</td><td>Exclude &amp; strip PII</td><td>Verify CSV hygiene before export</td></tr>
</tbody>
</table>

<h2>5. Five Hygiene Rules Before Importing Synonym Files</h2>
<p>Never paste unreviewed community synonym dictionaries into a live store. Audit every import against <a href="https://datatracker.ietf.org/doc/html/rfc4180" target="_blank" rel="noopener">RFC 4180 CSV formatting</a>, <a href="https://owasp.org/www-community/attacks/CSV_Injection" target="_blank" rel="noopener">OWASP CSV Injection safeguards</a>, and <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/URLs" target="_blank" rel="noopener">MDN URL structure guidance</a> so imports never break live search relevance or spreadsheet workstations:</p>
<table>
<thead><tr><th>Rule ID</th><th>Check</th><th>Why It Protects Revenue</th></tr></thead>
<tbody>
<tr><td>SY02</td><td>Zero duplicate terms across groups</td><td>Stops unpredictable ranking swings between overlapping sets</td></tr>
<tr><td>SY03</td><td>Zero generic stopwords (the, best, sale)</td><td>Prevents every browse query from exploding into full catalog noise</td></tr>
<tr><td>SY05</td><td>No 1–2 character short aliases</td><td>Avoids partial token matches drowning relevant SKUs</td></tr>
<tr><td>SY07</td><td>No customer emails or card strings</td><td>Keeps merchandising exports free of accidental shopper PII</td></tr>
<tr><td>SY08</td><td>Spec card under 2 KB uncompressed</td><td>Fast sharing with developers, agencies, and store managers</td></tr>
</tbody>
</table>

<h2>6. Running a Monthly Search Merchandising Rhythm</h2>
<p>Independent teams do not need a full-time search engineer to maintain healthy catalog discovery. Set one recurring 20-minute review on the first Monday of each month: pull the last 30 days of zero-result searches, drop any obvious order numbers or email addresses, test top 10 candidate aliases inside SynBench with the live simulator, confirm SY01–SY10 all display green pass badges, and hand the compact JSON rule set to whoever manages your Shopify Search &amp; Discovery or WooCommerce index.</p>
<p>During major seasonal product launches—such as spring footwear drops, holiday gift guides, or new bike-pack releases—prepare synonym sets one week before launch day. Adding common buyer nicknames ahead of ad campaigns prevents paid social clicks from landing on dead-end search states right when CPC costs peak. Pair each launch update with a dated 90-day redacted brief so team members can trace why an alias was introduced and review its recovery impact next quarter.</p>
<h2>7. Distinguishing Missing Stock From Synonym Gaps</h2>
<p>Not every zero-result query belongs in your synonym file. Shoppers occasionally search for discontinued models, competing brands you never carry, or future sizes still in production. Tag those terms separately in your merchandising notes column so your buying team sees real demand signals while your synonym file stays razor focused on items sitting ready to ship today. Keeping those two buckets separate prevents misleading redirects that frustrate buyers expecting a specific unavailable brand.</p>
<h2>8. Regional Spelling &amp; Marketplace Vocabulary Playbook</h2>
<p>Stores that ship across the United States, United Kingdom, Canada, and Australia quickly discover that a single SKU demands two or three parallel vocabularies. Apparel retailers see <em>sneakers</em> beside <em>trainers</em>, <em>pants</em> beside <em>trousers</em>, <em>sweater</em> beside <em>jumper</em>, and <em>vest</em> beside <em>waistcoat</em>. Home-goods merchants encounter <em>couch</em> versus <em>settee</em>, <em>drapes</em> versus <em>curtains</em>, <em>faucet</em> versus <em>tap</em>, and <em>nightstand</em> versus <em>bedside table</em>. Building clean regional synonym groups lets one product catalog convert international ad spend without duplicating SKU pages or bloating collection navigation.</p>
<p>Before expanding regional terms, inspect your analytics store-search report by country so you add only expressions your actual buyers type rather than importing bloated textbook thesaurus lists. Reviewing real search behavior also highlights unexpected seasonal nicknames—like <em>shacket</em>, <em>puffer</em>, or <em>carry-on spinner</em>—months before competitors add matching product tags. Keep a short dated changelog next to each synonym pack so returning merchandisers can see exactly which market prompted every alias and verify whether revenue improved over the following thirty days.</p>
<p><strong>Operational note:</strong> SynBench revenue estimates and synonym hygiene checks support internal merchandising planning only. They do not directly index live storefronts or guarantee specific sales increases.</p>
`,
  htmlZh: `
<p>愿意主动点开独立站搜索框的访客，购买意向通常明显高于随便刷页面的游客。然而绝大多数独立站每周都在默默损失订单，原因往往不是商品缺货，而是最基础的“说法不一致”。英国买家搜 <em>trainers</em>，商品标题写的却是 <em>Sneaker</em>；家居买家搜 <em>couch</em>，标题写的是 <em>Sofa</em>；骑行客搜 <em>bidon</em> 或 <em>torch</em>，后台录入的却是 <em>Water Bottle</em> 与 <em>Headlamp</em>。只要缺乏同义词规则，这些高意向搜索都会直接撞上“未找到商品”页面。</p>
<p>本文说明如何用自家店铺的搜索量、客单价和搜索转化率估算零结果漏单金额，对比服饰、家居与户外三大常见场景的同义词映射方法，并给出导入正式后台前必须核查的五条卫生规则。</p>

<h2>1. 为什么“0 结果”比普通跳出更伤营收</h2>
<p>综合 <a href="https://baymard.com/research/ecommerce-search" target="_blank" rel="noopener">Baymard Institute 电商搜索可用性研究</a> 与 <a href="https://www.nngroup.com/articles/search-and-you-may-find/" target="_blank" rel="noopener">Nielsen Norman Group 搜索行为观察</a>，顾客在站内搜索时会自然使用地区习惯词、连写拼写和日常简称。一旦出现零结果提示，大部分人不会反复猜你的内部类目词，而是直接认定店里没货并转身离开。</p>
<table>
<thead><tr><th>顾客搜索写法</th><th>常见商品标题</th><th>未命中原因</th><th>推荐处理方式</th></tr></thead>
<tbody>
<tr><td>trainers / kicks</td><td>Canvas Low Sneaker</td><td>英美口语用词差异</td><td>配置双向同义词组</td></tr>
<tr><td>tee shirt / tshirt</td><td>Heavyweight Cotton T-Shirt</td><td>空格与连字符差异</td><td>加入连写拼写变体</td></tr>
<tr><td>couch / loveseat</td><td>Three-Seat Linen Sofa</td><td>生活别名未收录</td><td>补充家居常搜别名组</td></tr>
<tr><td>bidon / cycling flask</td><td>Insulated Squeeze Bottle</td><td>垂直圈层术语差异</td><td>建立户外专有名词组</td></tr>
<tr><td>sneekers / hoody</td><td>Sneaker / Hoodie</td><td>高频轻微拼写错误</td><td>定向加入纠错同义词</td></tr>
</tbody>
</table>

<h2>2. 用保守公式估算每月流失营收</h2>
<p>在决定投入预算或购买高价月付搜索插件之前，先用可核验的保守数据算出真正值得修的口子。参照 <a href="https://www.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs" target="_blank" rel="noopener">SBA 小微商业成本核算参考</a> 与 <a href="https://developers.google.com/search/docs/appearance/structured-data/product" target="_blank" rel="noopener">Google 商品目录结构指引</a>，将未映射的零结果月搜索量乘以基础搜索转化率与客单价，就能得到直观对比：</p>
<table>
<thead><tr><th>行业示例</th><th>月未映射零结果搜索量</th><th>预估搜索转化率</th><th>参考客单价</th><th>月流失营收估值</th></tr></thead>
<tbody>
<tr><td>服饰与鞋履独立站</td><td>2,400</td><td>3.1%</td><td>$82</td><td><strong>$6,101 / 月</strong></td></tr>
<tr><td>家居与家具独立站</td><td>1,650</td><td>1.7%</td><td>$248</td><td><strong>$6,956 / 月</strong></td></tr>
<tr><td>骑行与户外装备站</td><td>1,180</td><td>2.5%</td><td>$116</td><td><strong>$3,422 / 月</strong></td></tr>
<tr><td>小型垂直精品店</td><td>450</td><td>2.2%</td><td>$64</td><td><strong>$634 / 月</strong></td></tr>
</tbody>
</table>
<p>哪怕只挽回其中一半的搜索请求，修好前十组高频同义词所带来的全年收益，往往也高于反复更换首页横幅或弹窗文案。</p>

<h2>3. 双向同义词与单向跳转的分工</h2>
<p>参考 <a href="https://help.shopify.com/en/manual/online-store/search-and-discovery/synonyms" target="_blank" rel="noopener">Shopify Search &amp; Discovery 同义词文档</a> 与 <a href="https://www.algolia.com/doc/guides/managing-results/optimize-search-results/adding-synonyms/in-depth/synonyms/" target="_blank" rel="noopener">Algolia 同义词实践指引</a>，并非所有词都适合写成双向互通。真正等价的商品词适合双向组（如沙发与 couch）；过于宽泛的活动词或搭配词则更适合单向跳转至对应合集页，避免无关配饰挤占主力款位置。</p>
<table>
<thead><tr><th>规则类型</th><th>实际效果</th><th>合适示例</th><th>常见踩坑</th></tr></thead>
<tbody>
<tr><td>双向同义词</td><td>组内任一词都能搜出彼此</td><td>hoodie, hoody, hooded sweatshirt</td><td>混入“top”等泛词导致结果杂乱</td></tr>
<tr><td>单向跳转规则</td><td>指定词直达分类或活动页</td><td>gift guide → /collections/gifts</td><td>填成失效地址或不安全协议</td></tr>
<tr><td>拼写变体补充</td><td>修复日志里高频误拼</td><td>tshirt, tee shirt → t-shirt</td><td>塞入过多一两个字母的短碎片</td></tr>
<tr><td>地区词别名</td><td>打平英美澳不同叫法</td><td>fender, mudguard → splash guard</td><td>把同一个词同时放进两组规则</td></tr>
</tbody>
</table>

<h2>4. 按搜索量分级清理，先做最值钱的 20 个词</h2>
<p>从 <a href="https://support.google.com/analytics/answer/9216061" target="_blank" rel="noopener">GA4 站内搜索报告</a>、<a href="https://woocommerce.com/products/woocommerce-product-search/" target="_blank" rel="noopener">WooCommerce Product Search</a> 或 <a href="https://apps.shopify.com/doofinder" target="_blank" rel="noopener">Doofinder 后台分析</a> 导出最近 30 到 90 天记录，筛选出结果数为 0 的行并按月搜量降序排列。多数站点只需要优先补齐前 20 个高频缺失词，就能消除六到七成以上的真实零结果访问。</p>
<table>
<thead><tr><th>优先级</th><th>月搜索量区间</th><th>建议处理时间</th><th>后续复盘频率</th></tr></thead>
<tbody>
<tr><td>一级：紧急缺口</td><td>250 次以上 / 月</td><td>48 小时内映射上线</td><td>每周复查点击率变化</td></tr>
<tr><td>二级：高意向词</td><td>50 – 249 次 / 月</td><td>每周五批量核对补齐</td><td>每月检查一次冲突项</td></tr>
<tr><td>三级：长尾词汇</td><td>10 – 49 次 / 月</td><td>按季度集中梳理</td><td>顺带清理下架款旧词</td></tr>
<tr><td>四级：噪声与隐私</td><td>机器人、邮箱或订单号</td><td>直接剔除，禁止入库</td><td>导出前检查公式与隐私</td></tr>
</tbody>
</table>

<h2>5. 导入线上商店前必查的五条卫生规则</h2>
<p>千万不要把网上随便下载的通用同义词包直接导进正式店铺。每次导入前对照 <a href="https://datatracker.ietf.org/doc/html/rfc4180" target="_blank" rel="noopener">RFC 4180 表格规范</a>、<a href="https://owasp.org/www-community/attacks/CSV_Injection" target="_blank" rel="noopener">OWASP 表格公式注入防护</a> 与 <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/URLs" target="_blank" rel="noopener">MDN 网址规范</a> 完成自检：</p>
<table>
<thead><tr><th>检查号</th><th>核查内容</th><th>能避免的业务问题</th></tr></thead>
<tbody>
<tr><td>SY02</td><td>跨组无重复词条</td><td>防止同一个搜索词在不同规则里反复跳变排序</td></tr>
<tr><td>SY03</td><td>不含泛停用词（the / best / sale）</td><td>避免顾客搜促销或短语时整店无关商品一起涌出</td></tr>
<tr><td>SY05</td><td>不含 1–2 字符短别名</td><td>杜绝过短词根误匹配到不相干的类目商品</td></tr>
<tr><td>SY07</td><td>规则里无邮箱或疑似卡号</td><td>避免客户隐私信息意外流入团队共享文档</td></tr>
<tr><td>SY08</td><td>说明卡未压缩低于 2 KB</td><td>方便快速发给开发、外包和店长核对实施</td></tr>
</tbody>
</table>

<h2>6. 建立每月二十分钟的站内搜索维护节奏</h2>
<p>中小独立站完全不需要专门雇人维护搜索字典。只要在每月第一个周一花二十分钟：导出近 30 天零结果词表，先删掉订单号和邮箱残留，再把高频候选词放进 SynBench 实时模拟框里逐个开关测试，确认十项检查全部绿灯后，把精简的 JSON 规则文件交给负责后台的同事更新即可。</p>
<p>在新品发售、换季上新或大促投放广告前一周，更应该提前准备对应的买家俗称和简称。广告点击成本高峰期最怕访客进站一搜显示“无结果”，提前配好规则并留存 90 天脱敏简报，下个季度复盘时也能清楚追溯每组词的挽回价值，避免团队重复踩坑。</p>
<h2>7. 分清“真的没货”与“词汇没对上”</h2>
<p>并不是所有零结果词都应该加进同义词库。顾客有时会搜索已经停产的老款、店里根本不卖的竞品品牌，或者还在打样阶段的新尺码。建议在备注栏里把这类词单独标为“缺货/选品需求”，留给采购团队做新品参考，而不是强行把顾客跳转到完全不同的商品上。区分这两类词既能保护搜索体验，也能顺带挖掘真实买单需求。</p>
<p><strong>使用边界说明：</strong>SynBench 的流失营收测算与同义词冲突检查仅作运营规划与配置参考，不直接接入线上商店索引，也不保证实际转化率涨幅。</p>
`,
  faqsEn: [
    ['How much revenue does a typical zero-result query gap cost?', 'Multiply unmapped zero-result monthly searches by your search CVR and AOV. For example, 1,000 unmapped searches at 2.5% CVR and $100 AOV represents roughly $2,500/month in exposed demand.'],
    ['Should I put brand names or typos in the same multi-way synonym group?', 'Keep exact product equivalents in multi-way groups and handle repeat misspellings carefully; never mix competing unavailable brands with in-stock SKUs.'],
    ['Why do duplicate terms across two synonym groups cause bugs?', 'Search engines resolve overlapping rules inconsistently, causing rankings to swing unpredictably depending on index update order.'],
    ['How often should an ecommerce team refresh its search synonyms?', 'Monthly 20-minute audits catch seasonal vocabulary shifts and launch nicknames before paid-traffic clicks hit dead ends.'],
    ['Does SynBench index my live Shopify or WooCommerce storefront?', 'No. All catalog simulation and CSV hygiene checks execute strictly inside your browser RAM as a safe planning workbench.'],
    ['Why include a non-stopword check in synonym audits?', 'Terms like "the", "best", or "sale" match too broadly and flood top results with irrelevant items, lowering add-to-cart rates.'],
  ],
  faqsZh: [
    ['一个零结果词汇缺口大概会流失多少营收？', '可以用“月未映射零结果搜索量 × 搜索转化率 × 客单价”估算。例如每月 1,000 次未映射搜索，按 2.5% 转化率和 100 美元客单价算，约对应每月 2,500 美元的流失机会。'],
    ['常见错别字能直接放进双向同义词组吗？', '轻微高频误拼可以谨慎加入对应商品组，但不要把店里根本不卖的竞品品牌词强行指向无关商品。'],
    ['为什么同一个词同时出现在两组同义词里会出问题？', '搜索后台处理重叠规则时容易出现优先级冲突，导致相同关键词在不同时间返回不稳定、互相矛盾的商品排序。'],
    ['独立站多久复盘一次站内搜索同义词比较合适？', '建议每月花二十分钟检查一次近 30 天零结果词表；换季和大促投放前一周提前补好新品别名。'],
    ['SynBench 会直接修改我的线上商店后台索引吗？', '不会。所有搜索模拟与日志表格检查均在浏览器本地内存完成，仅输出可审核的规则文件供您自行导入。'],
    ['为什么要拦住 “the / best / sale” 这类泛停用词？', '泛词命中范围过宽，一旦放进同义词组会把大量无关商品推到前排，反而降低加购和成交意愿。'],
  ],
};
