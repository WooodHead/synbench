export default {
  slug: 'shopify-search-and-discovery-synonym-json-conflict-checklist',
  titleEn: 'Shopify Search & Discovery Synonym JSON Conflict Checklist (2026)',
  titleZh: 'Shopify Search & Discovery 同义词 JSON 冲突检查清单（2026）',
  descEn: 'Prevent silent rule collisions, invalid JSON formatting, overly wide term sets, and store-crashing redirects when exporting synonym configurations for Shopify, Algolia, or WooCommerce.',
  descZh: '排查 Shopify、Algolia 与 WooCommerce 同义词 JSON 规则中的重复词条冲突、格式报错、词组过宽与异常跳转风险，上线前一次清干净。',
  htmlEn: `
<p>Formatting synonym rules in JSON looks simple until a single duplicate term or stray trailing comma blocks an entire deployment—or worse, passes syntax validation silently while confusing shoppers on mobile. Teams exporting lists across <a href="https://help.shopify.com/en/manual/online-store/search-and-discovery/synonyms" target="_blank" rel="noopener">Shopify Search &amp; Discovery</a>, <a href="https://www.algolia.com/doc/api-reference/api-methods/save-synonyms/" target="_blank" rel="noopener">Algolia synonym APIs</a>, and <a href="https://woocommerce.com/products/woocommerce-product-search/" target="_blank" rel="noopener">WooCommerce Product Search</a> benefit from running one disciplined pre-flight checklist before saving any rule batch.</p>
<p>This guide maps out the exact JSON structure exported by SynBench, flags the six silent logic defects that basic linters miss, and shows how to keep every synonym group tight, measurable, and simple to roll back.</p>

<h2>1. Standard Portable JSON Schema Across Platforms</h2>
<p>Following <a href="https://datatracker.ietf.org/doc/html/rfc8259" target="_blank" rel="noopener">RFC 8259 JSON specification rules</a> ensures exported synonym arrays parse cleanly in Node, Python, CI scripts, and admin dashboards without custom stripping:</p>
<table>
<thead><tr><th>JSON Field</th><th>Type</th><th>Example Value</th><th>Validation Rule</th></tr></thead>
<tbody>
<tr><td><code>id</code></td><td>String</td><td><code>"sg-sneaker"</code></td><td>Stable ASCII identifier for diffs</td></tr>
<tr><td><code>type</code></td><td>String</td><td><code>"synonym"</code></td><td>Explicit rule type enum</td></tr>
<tr><td><code>terms</code></td><td>String[]</td><td><code>["sneakers","trainers","kicks"]</code></td><td>2–12 unique lowercase terms</td></tr>
</tbody>
</table>

<h2>2. Six Silent Synonym Defects Basic JSON Validators Miss</h2>
<p>A JSON parser only catches broken braces and trailing commas. It never alerts you when <em>trainers</em> lands in both a running-shoe group and a gym-bag group, or when a team member adds <em>a</em> or <em>new</em> inside a high-traffic seasonal set. Audit against <a href="https://www.elastic.co/guide/en/elasticsearch/reference/current/analysis-synonym-graph-tokenfilter.html" target="_blank" rel="noopener">Elasticsearch synonym graph documentation</a> and <a href="https://typesense.org/docs/27.0/api/synonyms.html" target="_blank" rel="noopener">Typesense synonym references</a>:</p>
<table>
<thead><tr><th>Defect Type</th><th>Sample Bad Input</th><th>Storefront Consequence</th><th>SY Rule</th></tr></thead>
<tbody>
<tr><td>Cross-group collision</td><td><code>trainers</code> in 2 groups</td><td>Unstable or noisy recall</td><td>SY02</td></tr>
<tr><td>Stopword pollution</td><td><code>"best"</code>, <code>"free"</code>, <code>"shop"</code></td><td>Entire catalog matches query</td><td>SY03</td></tr>
<tr><td>Single-term group</td><td><code>["couch"]</code></td><td>Dead no-op rule clutter</td><td>SY04</td></tr>
<tr><td>Ultra-short alias</td><td><code>"xl"</code>, <code>"xs"</code>, <code>"t"</code></td><td>Token explosion on mobile</td><td>SY05</td></tr>
<tr><td>Bloated umbrella set</td><td>18 unrelated nouns in 1 group</td><td>Dilutes top-3 relevance</td><td>SY06</td></tr>
<tr><td>Accidental PII</td><td>Customer email or 16-digit PAN</td><td>Compliance &amp; privacy exposure</td><td>SY07</td></tr>
</tbody>
</table>

<h2>3. Keeping Multi-Word Phrases Predictable</h2>
<p>Multi-word synonyms such as <em>tee shirt</em>, <em>bedside table</em>, or <em>water bottle</em> behave differently depending on whether a search engine applies query-time or index-time expansion. Check <a href="https://help.shopify.com/en/manual/online-store/search-and-discovery" target="_blank" rel="noopener">Shopify Search &amp; Discovery setup docs</a> and test both spaced and collapsed forms (<code>tee shirt</code>, <code>tshirt</code>, <code>t-shirt</code>) separately inside real staging searches before pushing live campaigns.</p>
<table>
<thead><tr><th>Phrase Style</th><th>Recommended Form</th><th>Watch Out For</th></tr></thead>
<tbody>
<tr><td>Hyphenated word</td><td>Include <code>t-shirt</code> &amp; <code>tshirt</code></td><td>Tokenizers splitting on hyphens</td></tr>
<tr><td>Two-word noun</td><td>Include <code>bar stool</code> &amp; <code>barstool</code></td><td>Partial matches on “bar” alone</td></tr>
<tr><td>Plural / singular</td><td>Usually handled by stemming</td><td>Irregular plurals (e.g., scarf/scarves)</td></tr>
<tr><td>Metric/imperial shorthand</td><td>Map carefully per category</td><td>False matches across unrelated sizes</td></tr>
</tbody>
</table>

<h2>4. Safe Redirect URL Hygiene Inside Searchandising</h2>
<p>Beyond synonyms, merchants occasionally map seasonal queries like <em>mothers day</em> or <em>size chart</em> directly to landing URLs. Validate every redirect cell strictly following <a href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">OWASP Top Ten web security practices</a> and <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/301" target="_blank" rel="noopener">MDN HTTP redirect documentation</a>: allow only relative root paths starting with a single slash (<code>/collections/gifts</code>) or explicit <code>https://</code> destinations, blocking <code>javascript:</code>, protocol-relative <code>//</code>, and plain HTTP links.</p>
<table>
<thead><tr><th>Redirect Value</th><th>Safe?</th><th>Why</th></tr></thead>
<tbody>
<tr><td><code>/collections/outerwear</code></td><td><strong>Yes</strong></td><td>Relative storefront route stays on-origin</td></tr>
<tr><td><code>https://example.com/sale</code></td><td><strong>Yes</strong></td><td>Explicit encrypted HTTPS URL</td></tr>
<tr><td><code>//other-site.com/x</code></td><td>No</td><td>Protocol-relative open-redirect risk</td></tr>
<tr><td><code>javascript:alert(1)</code></td><td>No</td><td>Script injection hazard</td></tr>
</tbody>
</table>

<h2>5. Versioned Rollback Routine for Lean Teams</h2>
<p>Store each exported <code>synbench-synonyms.json</code> file inside a dated folder alongside its <a href="https://web.dev/articles/top-cwv" target="_blank" rel="noopener">performance-clean</a> HTML card and <a href="https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview" target="_blank" rel="noopener">sitemap-verified</a> collection list, referencing <a href="https://stripe.com/pricing" target="_blank" rel="noopener">transparent SaaS cost checks</a> whenever comparing recurring tooling. If search CTR drops after an edit, pasting last month’s clean JSON restores normal recall in under sixty seconds.</p>
<table>
<thead><tr><th>Release Step</th><th>Owner</th><th>Target Time</th><th>Evidence Kept</th></tr></thead>
<tbody>
<tr><td>Export CSV &amp; run SY01–SY10</td><td>Merchandiser</td><td>5 min</td><td>10/10 green pass screenshot</td></tr>
<tr><td>Copy clean JSON &amp; archive</td><td>Catalog Ops</td><td>2 min</td><td>Dated <code>.json</code> snapshot</td></tr>
<tr><td>Import &amp; spot-check 5 queries</td><td>Store Admin</td><td>3 min</td><td>Mobile + desktop search test</td></tr>
<tr><td>Share 90-day redacted brief</td><td>Team Lead</td><td>1 min</td><td>Read-only link without PII</td></tr>
</tbody>
</table>

<h2>6. Testing Synonym Updates Without Hurting Core Head Terms</h2>
<p>Before shipping a new synonym batch across your storefront, run five quick regression checks using your top revenue-generating product queries (your store’s highest-converting head terms). Make sure those queries still return the exact same top three bestsellers after synonym expansion. New aliases should strictly rescue missed queries without diluting relevance for shoppers who already typed the right product title.</p>
<p>If an alias rescues <em>kicks</em> nicely yet unexpectedly pushes a canvas low-top above leather boots on a broader query like <em>shoes</em>, tighten the group breadth immediately so each cluster stays narrowly focused on true equivalents. Smaller, disciplined groups of 3 to 6 terms consistently outperform massive 20-word catch-all lists across both Shopify and WooCommerce catalogs.</p>
<h2>7. Documenting Ownership So Rules Stay Clean After Staff Changes</h2>
<p>Many stores inherit legacy synonym files packed with half-remembered campaign names and abandoned holiday terms. Assigning each rule a descriptive ASCII ID—such as <code>sg-sneaker</code>, <code>hg-sofa</code>, or <code>cg-lamp</code>—alongside a short plain-language note makes quarterly cleanup effortless. When someone new joins your merchandising team, opening one clean JSON archive and one concise spec card explains the entire search vocabulary in five minutes instead of requiring detective work across buried plugin screens.</p>
<h2>8. Troubleshooting Common Import Rejections on Shopify &amp; Algolia</h2>
<p>When a search platform rejects a bulk synonym upload, the culprit usually falls into one of four mechanical errors: trailing commas at the end of a JSON array, mixed curly quotes pasted from word processors, duplicate rule IDs copied from last season’s file, or synonym entries exceeding platform character caps. Exporting clean straight-quoted JSON directly from SynBench eliminates smart-quote contamination immediately and forces every group to carry a distinct lowercase term array between 2 and 12 entries.</p>
<p>For multi-language storefronts selling in English plus French, German, or Spanish, keep one separate JSON archive per language storefront instead of merging foreign nouns into one mega-file. Mixing <em>pullover</em>, <em>hoodie</em>, and unrelated loanwords across locales creates unexpected recall noise in secondary markets. Dedicated per-locale files stay compact, remain easy for regional translators to review, and let store admins roll back one single country update in seconds without disturbing high-converting domestic catalogs.</p>
<h2>9. Coordinating Synonym Changes Across Merchandising, Dev &amp; Support</h2>
<p>Support inbox logs frequently reveal buyer nicknames weeks before they show up in paid search dashboards. When customer service agents hear three shoppers in one week ask whether you stock <em>chinos</em>, <em>packable windbreakers</em>, or <em>desk lamps with warm bulbs</em>, pass those exact phrases into SynBench Tab 1, check zero conflicts under SY01–SY10, and bundle the approved update into Friday’s scheduled JSON deploy. Keeping a lightweight shared review cadence aligns what buyers ask in chat with what storefront search surfaces on mobile and desktop alike.</p>
<p>Treat every published JSON snapshot like lightweight storefront configuration code rather than an informal scratchpad. Name archived files with the ISO release date and catalog slug—such as <code>apparel-synonyms-2026-12.json</code>—so anyone reviewing an unexpected drop in search conversion can compare the exact term arrays side by side in under a minute. Combining small disciplined batches, explicit ASCII identifiers, and clean rollback files turns synonym governance into a calm, repeatable ten-minute habit rather than an emergency fix during peak retail traffic weeks.</p>
<p><strong>Operational note:</strong> Exported JSON rules are generic structured drafts for review and manual upload. Verify platform-specific import limits inside your Shopify, Algolia, or WooCommerce admin documentation before publishing.</p>
`,
  htmlZh: `
<p>同义词 JSON 规则看起来非常简单，可实际上线时只要多出一个重复词条或多余逗号，就可能让整批导入失败；更糟的是语法检查虽然顺利通过，但两个规则组偷偷重叠，结果手机端顾客搜索时排序乱套。无论是导入 <a href="https://help.shopify.com/en/manual/online-store/search-and-discovery/synonyms" target="_blank" rel="noopener">Shopify Search &amp; Discovery</a>、<a href="https://www.algolia.com/doc/api-reference/api-methods/save-synonyms/" target="_blank" rel="noopener">Algolia 同义词接口</a> 还是 <a href="https://woocommerce.com/products/woocommerce-product-search/" target="_blank" rel="noopener">WooCommerce Product Search</a>，都建议先走完这份轻量冲突检查清单。</p>
<p>下文拆解 SynBench 输出的通用 JSON 结构、普通语法校验器发现不了的六类隐藏缺陷，以及精简可回退的日常发布步骤。</p>

<h2>1. 跨平台通用的精简 JSON 结构</h2>
<p>严格遵循 <a href="https://datatracker.ietf.org/doc/html/rfc8259" target="_blank" rel="noopener">RFC 8259 JSON 规范</a>，确保导出的规则数组可直接被后台工具或常见脚本顺利读取：</p>
<table>
<thead><tr><th>JSON 字段</th><th>类型</th><th>示例值</th><th>建议校验规则</th></tr></thead>
<tbody>
<tr><td><code>id</code></td><td>文本</td><td><code>"sg-sneaker"</code></td><td>稳定的英文短编号，方便比对版本</td></tr>
<tr><td><code>type</code></td><td>文本</td><td><code>"synonym"</code></td><td>明确标明同义词规则类型</td></tr>
<tr><td><code>terms</code></td><td>文本数组</td><td><code>["sneakers","trainers","kicks"]</code></td><td>每组 2–12 个不重复的小写词条</td></tr>
</tbody>
</table>

<h2>2. 普通语法检查漏掉的六类逻辑缺陷</h2>
<p>语法校验只能帮你找出少打的引号或花括号，却永远不会提醒你 <em>trainers</em> 同时被写进了两个组，也不会拦住误加进来的 <em>best</em>、<em>new</em> 或客户邮箱。结合 <a href="https://www.elastic.co/guide/en/elasticsearch/reference/current/analysis-synonym-graph-tokenfilter.html" target="_blank" rel="noopener">Elasticsearch 同义词文档</a> 与 <a href="https://typesense.org/docs/27.0/api/synonyms.html" target="_blank" rel="noopener">Typesense 同义词参考</a> 整理如下：</p>
<table>
<thead><tr><th>缺陷类型</th><th>错误示例</th><th>线上影响</th><th>对应规则</th></tr></thead>
<tbody>
<tr><td>跨组词条冲突</td><td><code>trainers</code> 出现在两组</td><td>排序摇摆不定、结果混杂</td><td>SY02</td></tr>
<tr><td>泛停用词污染</td><td><code>"best"</code> / <code>"free"</code> / <code>"shop"</code></td><td>搜一个词拉出整店无关款</td><td>SY03</td></tr>
<tr><td>单条无效规则</td><td><code>["couch"]</code></td><td>纯冗余配置，无实际效果</td><td>SY04</td></tr>
<tr><td>过短歧义别名</td><td><code>"xl"</code> / <code>"xs"</code> / <code>"t"</code></td><td>手机端词根误命中暴增</td><td>SY05</td></tr>
<tr><td>臃肿大杂烩组</td><td>一组塞了 18 个宽泛名词</td><td>冲淡真正核心爆款排名</td><td>SY06</td></tr>
<tr><td>误带隐私信息</td><td>邮箱或 16 位长数字</td><td>给内部文档带来泄露风险</td><td>SY07</td></tr>
</tbody>
</table>

<h2>3. 多词短语与连写变体的稳妥写法</h2>
<p>像 <em>tee shirt</em>、<em>bedside table</em>、<em>water bottle</em> 这类短语，不同搜索引擎对空格和连字符的拆分策略略有差异。参考 <a href="https://help.shopify.com/en/manual/online-store/search-and-discovery" target="_blank" rel="noopener">Shopify 搜索设置说明</a>，建议同时准备带空格和连写版本，在正式上线前先用测试词分别验一遍。</p>
<table>
<thead><tr><th>短语类型</th><th>推荐录入</th><th>注意事项</th></tr></thead>
<tbody>
<tr><td>连字符单词</td><td>同时保留 <code>t-shirt</code> 与 <code>tshirt</code></td><td>留意分词器是否自动拆开横线</td></tr>
<tr><td>双词组合名词</td><td>保留 <code>bar stool</code> 与 <code>barstool</code></td><td>避免把单独的“bar”放成等价词</td></tr>
<tr><td>单复数形式</td><td>常规单复数通常自动归并</td><td>不规则复数（如 scarf/scarves）可补充</td></tr>
<tr><td>尺寸单位简写</td><td>按具体类目谨慎映射</td><td>防止不同商品尺寸之间误混淆</td></tr>
</tbody>
</table>

<h2>4. 搜索跳转网址必须经过安全筛查</h2>
<p>除了同义词组，运营还常把 <em>mothers day</em> 或 <em>size chart</em> 这类词直接跳转到指定页面。对照 <a href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">OWASP 常见安全建议</a> 与 <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/301" target="_blank" rel="noopener">MDN HTTP 跳转文档</a>，只允许以单斜杠开头的站内相对路径（如 <code>/collections/gifts</code>）或完整的 <code>https://</code> 加密网址，拦截 <code>javascript:</code>、双斜杠外部跳转与普通 HTTP 链接。</p>
<table>
<thead><tr><th>跳转地址</th><th>是否安全</th><th>原因说明</th></tr></thead>
<tbody>
<tr><td><code>/collections/outerwear</code></td><td><strong>安全</strong></td><td>站内相对路径，不会跳离本店</td></tr>
<tr><td><code>https://example.com/sale</code></td><td><strong>安全</strong></td><td>明确加密的 HTTPS 完整网址</td></tr>
<tr><td><code>//other-site.com/x</code></td><td>不安全</td><td>双斜杠写法存在跳转劫持风险</td></tr>
<tr><td><code>javascript:alert(1)</code></td><td>不安全</td><td>脚本注入隐患，必须立即拦下</td></tr>
</tbody>
</table>

<h2>5. 小团队一分钟就能学会的版本备份习惯</h2>
<p>每次更新前，把导出的 <code>synbench-synonyms.json</code> 和对应的 <a href="https://web.dev/articles/top-cwv" target="_blank" rel="noopener">精简性能</a> 静态说明卡及 <a href="https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview" target="_blank" rel="noopener">站点地图核验清单</a> 按日期存好，同时结合 <a href="https://stripe.com/pricing" target="_blank" rel="noopener">公开费率常识</a> 管好日常插件开支。一旦某次改动导致点击率下滑，粘贴上月备份 JSON 就能在六十秒内恢复正常：</p>
<table>
<thead><tr><th>发布步骤</th><th>负责角色</th><th>预估耗时</th><th>留存记录</th></tr></thead>
<tbody>
<tr><td>导入日志并核查 SY01–SY10</td><td>商品运营</td><td>5 分钟</td><td>十项绿灯检查结果</td></tr>
<tr><td>复制干净 JSON 并按日留档</td><td>目录专员</td><td>2 分钟</td><td>带日期的 <code>.json</code> 文件</td></tr>
<tr><td>导入后台并实测 5 个词</td><td>店铺管理员</td><td>3 分钟</td><td>电脑与手机各测一遍</td></tr>
<tr><td>发出 90 天脱敏简报</td><td>团队负责人</td><td>1 分钟</td><td>不含隐私的只读链接</td></tr>
</tbody>
</table>

<h2>6. 改动同义词后，别忘了复核最赚钱的热门词</h2>
<p>每次把新规则传进后台之前，先挑出本店平时成交额最高的前五个热门搜索词做一次回归检查。确认这些主词排在最前面的三款爆款没有被新规则挤下去。好的同义词只应该“救回原本搜不到的词”，而不应该干扰已经搜得很准的老顾客。</p>
<p>如果发现加上 <em>kicks</em> 之后，搜宽泛词 <em>shoes</em> 时排序变得奇怪，就立刻把宽泛大词拆出该组，让每一组只保留真正意思完全相近的 3 到 6 个词汇。越克制清晰的规则组，长期维护成本越低，转换效果也越稳。</p>
<h2>7. 给每组规则起清晰编号，人员交接不抓瞎</h2>
<p>很多老店铺后台的同义词清单堆满了看不懂的旧活动词，新同事接手根本不敢动。坚持用直观的英文编号（例如 <code>sg-sneaker</code>、<code>hg-sofa</code>、<code>cg-lamp</code>）并配合一行简短说明备注，季度清理时一眼就能看出哪些词还在服务主营款、哪些词早已过时。配合导出的说明卡和 90 天简报，新成员五分钟就能看清整套站内搜索逻辑。</p>
<h2>8. 常见导入报错排查与多语言分店管理习惯</h2>
<p>后台导入同义词 JSON 失败时，八成逃不出四个小毛病：数组末尾多打了逗号、从文档软件粘贴时带进了弯引号、沿用去年文件导致规则编号重复，或者单组词条超过平台字数限制。从 SynBench 直接复制的标准直引号 JSON 可以一次避开弯引号和格式错乱，并自动把每组词数控制在实际好维护的 2 至 12 个以内。</p>
<p>如果你的独立站同时面向英语、法语、德语或西班牙语市场，强烈建议按国家站点分别留存独立 JSON 文件，不要把不同语种混进同一份大清单。分站点独立保存文件既方便母语同事单独校对，也能在某个区域市场出现点击下滑时单独撤回改动，完全不影响其他主力国家的搜索表现与日常出单。</p>
<p><strong>使用边界说明：</strong>导出的 JSON 文件仅作为通用结构草稿供人工审阅与导入，正式上传前请结合 Shopify、Algolia 或 WooCommerce 后台具体限制进行确认。</p>
`,
  faqsEn: [
    ['Is this synonym JSON directly readable by Shopify and Algolia?', 'It outputs a clean RFC 8259 JSON array ({id, type, terms}) aligned with Algolia and easy to adapt for Shopify Search & Discovery bulk review.'],
    ['Why limit each synonym group to 12 terms?', 'Overly wide groups dilute top-result relevance and trigger unpredictable matches across mobile catalogs; 3–6 tightly equivalent terms work best.'],
    ['What redirect URL formats are blocked during CSV review?', 'Any protocol-relative URL (//), non-HTTPS absolute link, or javascript: / data: scheme triggers INVALID_REDIRECT_URL immediately.'],
    ['Should singular and plural nouns both be listed?', 'Most modern engines handle simple -s plurals via stemming; only add irregular plurals or regional spelling variants found in your logs.'],
    ['How do I roll back a bad synonym import quickly?', 'Keep a dated copy of each clean JSON export. If search CTR drops, re-importing last month’s clean snapshot restores prior behavior right away.'],
    ['Can a 1-character alias break storefront search?', 'Yes. Single-letter or two-letter aliases inflate candidate counts and surface unrelated SKUs ahead of intended products.'],
  ],
  faqsZh: [
    ['导出的同义词 JSON 能直接给 Shopify 和 Algolia 用吗？', '导出格式是符合 RFC 8259 标准的通用数组（含 id、type、terms），结构贴近 Algolia，也方便导入 Shopify Search & Discovery 前做批量核对。'],
    ['为什么要把单组词数限制在 12 个以内？', '单组加入太多宽泛词会稀释前排商品相关性，建议每组只保留 3 到 6 个真正等价的高频词汇。'],
    ['CSV 审核会拦截哪些不安全的跳转地址？', '双斜杠协议相对链接（//）、非 HTTPS 的外部绝对地址以及 javascript: 或 data: 危险开头都会立即标出异常。'],
    ['常规名词的单复数需要全都写一遍吗？', '大多数现代搜索系统会自动处理普通单复数，只需补充不规则变化和日志里真实出现过的地区写法即可。'],
    ['更新完同义词发现转化变差怎么快速回退？', '每次更新前保存一份带日期的干净 JSON 文件，遇到异常时重新导入上一版就能很快恢复原样。'],
    ['一两个字母的短别名真的会影响搜索吗？', '会的。过短别名极易和其他商品标题发生误匹配，在手机端窄屏上尤其容易挤走真正想找的商品。'],
  ],
};
