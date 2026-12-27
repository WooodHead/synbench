export default {
  slug: 'bulk-5000-row-search-log-csv-audit-pii-and-redirect-hygiene-guide',
  titleEn: 'Bulk 5,000-Row Search-Log CSV Audit: PII, Redirects & Formula Safety Guide (2026)',
  titleZh: '5,000 行站内搜索日志 CSV 批量审核：隐私脱敏、安全跳转与防公式注入指南（2026）',
  descEn: 'Audit raw ecommerce search query exports inside browser RAM—catching zero-result gaps, duplicate conflicts, formula injection prefixes, unsafe redirects, and accidental customer PII before sharing spreadsheets.',
  descZh: '在浏览器本地内存中审核最多 5,000 行电商搜索日志表，快速标出高搜零结果词、重复冲突、公式注入、危险跳转与误留客户隐私信息。',
  htmlEn: `
<p>Raw storefront search-log exports look harmless—just queries, hit counts, and clicks—until someone drops a 5,000-row file straight into Excel or shares it with a freelance agency. Shoppers accidentally paste order numbers, phone numbers, email addresses, or card strings into the search bar every single day. Bot scanners also probe query fields with <code>=CMD</code> spreadsheet payloads and broken URL strings. Opening or forwarding unscreened search logs exposes both internal workstations and customer privacy.</p>
<p>This guide outlines the exact 8-column RFC 4180 schema parsed locally by SynBench, explains all seven automated anomaly flags, and details how UTF-8 BOM safe exports keep teams clean without uploading one byte of data to a third-party server.</p>

<h2>1. Exact 8-Column CSV Schema for Search-Log Audits</h2>
<p>Following <a href="https://datatracker.ietf.org/doc/html/rfc4180" target="_blank" rel="noopener">RFC 4180 CSV syntax rules</a> allows quotes, embedded commas, and CRLF/LF line endings from Shopify, WooCommerce, GA4, or BigQuery exports to parse identically inside browser memory:</p>
<table>
<thead><tr><th>Column Name</th><th>Data Type</th><th>Sample Value</th><th>Audit Role</th></tr></thead>
<tbody>
<tr><td><code>query</code></td><td>String</td><td><code>trainers</code></td><td>Required term, stopword &amp; PII scan</td></tr>
<tr><td><code>monthly_searches</code></td><td>Number</td><td><code>1840</code></td><td>Prioritizes high-volume zero hits</td></tr>
<tr><td><code>results_count</code></td><td>Number</td><td><code>0</code></td><td>Detects dead-end shopper misses</td></tr>
<tr><td><code>clicks</code></td><td>Number</td><td><code>12</code></td><td>Tracks post-search engagement</td></tr>
<tr><td><code>synonym_target</code></td><td>String</td><td><code>sneakers</code></td><td>Flags collision across groups</td></tr>
<tr><td><code>redirect_url</code></td><td>String</td><td><code>/collections/sneakers</code></td><td>Checks relative or HTTPS safety</td></tr>
<tr><td><code>group_id</code></td><td>String</td><td><code>sg-sneaker</code></td><td>Catches conflicting rule owners</td></tr>
<tr><td><code>notes</code></td><td>String</td><td><code>UK buyer term</code></td><td>Human context &amp; formula check</td></tr>
</tbody>
</table>

<h2>2. All Seven Automated Defect Flags Explained</h2>
<p>Each imported row receives instant inspection against <a href="https://owasp.org/www-community/attacks/CSV_Injection" target="_blank" rel="noopener">OWASP CSV Injection mitigation</a>, <a href="https://www.pcisecuritystandards.org/standards/pci-dss/" target="_blank" rel="noopener">PCI DSS data hygiene standards</a>, and <a href="https://owasp.org/www-project-web-security-testing-guide/" target="_blank" rel="noopener">OWASP web redirect safety tests</a>:</p>
<table>
<thead><tr><th>Flag Name</th><th>Trigger Condition</th><th>Operational Risk</th><th>Fix Action</th></tr></thead>
<tbody>
<tr><td><code>FORMULA_RISK</code></td><td>Leading <code>= + - @ \t \r</code></td><td>Excel/Sheets code execution</td><td>Auto-escaped with leading <code>'</code></td></tr>
<tr><td><code>MISSING_FIELD</code></td><td>Blank query or invalid count</td><td>Breaks import parsers</td><td>Fill or remove malformed row</td></tr>
<tr><td><code>DUPLICATE_QUERY</code></td><td>Repeated query (case-insensitive)</td><td>Inflates search volume math</td><td>Merge counts into one row</td></tr>
<tr><td><code>SYNONYM_COLLISION</code></td><td>Same query → different target/group</td><td>Unstable storefront recall</td><td>Assign single canonical target</td></tr>
<tr><td><code>STOPWORD_OR_PII</code></td><td>Bare stopword, email, or 15–16 digits</td><td>Broad noise or PII leak</td><td>Delete row before sharing file</td></tr>
<tr><td><code>ZERO_RESULT_HIGH_VOL</code></td><td><code>results_count = 0</code>, vol ≥ 50, unmapped</td><td>Lost high-intent sales</td><td>Map synonym or safe redirect</td></tr>
<tr><td><code>INVALID_REDIRECT_URL</code></td><td>Non-relative, non-HTTPS, or <code>javascript:</code></td><td>Open redirect or XSS hazard</td><td>Replace with <code>/path</code> or <code>https://</code></td></tr>
</tbody>
</table>

<h2>3. Why Browser-RAM Processing Beats Cloud CSV Converters</h2>
<p>Uploading raw query exports to random online spreadsheet converters risks leaking customer emails, internal SKU codes, and unreleased seasonal search volume. Under <a href="https://gdpr.eu/what-is-gdpr/" target="_blank" rel="noopener">GDPR data-minimization guidance</a> and <a href="https://oag.ca.gov/privacy/ccpa" target="_blank" rel="noopener">CCPA consumer privacy principles</a>, parsing locally inside your browser tab keeps zero-copy privacy strict—closing the tab wipes every row immediately from memory.</p>
<table>
<thead><tr><th>Workflow Option</th><th>Leaves Device?</th><th>Formula Escaping</th><th>Max Audit Speed</th></tr></thead>
<tbody>
<tr><td>Random free online CSV site</td><td>Yes (risky)</td><td>Rarely applied</td><td>Slow upload / queue</td></tr>
<tr><td>Direct Excel double-click</td><td>No (local)</td><td>Executes formulas!</td><td>Fast but unsafe</td></tr>
<tr><td><strong>SynBench Pro (browser RAM)</strong></td><td><strong>Never</strong></td><td><strong>Auto <code>'</code> + UTF-8 BOM</strong></td><td><strong>5,000 rows in &lt;100 ms</strong></td></tr>
</tbody>
</table>

<h2>4. Safe Export Format: UTF-8 BOM &amp; Neutralized Prefixes</h2>
<p>When exporting a cleaned file, SynBench prepends a UTF-8 byte order mark (<code>\uFEFF</code>) so Excel renders accented words and CJK characters cleanly without mojibake, quotes cells containing commas or newlines per <a href="https://datatracker.ietf.org/doc/html/rfc4180" target="_blank" rel="noopener">RFC 4180</a>, and inserts a leading apostrophe before dangerous non-numeric formula prefixes while preserving negative numbers intact. Check <a href="https://support.google.com/docs/answer/40608" target="_blank" rel="noopener">Google Sheets CSV import notes</a> and <a href="https://developer.mozilla.org/en-US/docs/Web/API/File" target="_blank" rel="noopener">MDN local File API specs</a> for clean cross-OS compatibility.</p>
<table>
<thead><tr><th>Raw Cell</th><th>Exported Safe Cell</th><th>Why</th></tr></thead>
<tbody>
<tr><td><code>=HYPERLINK("http://x")</code></td><td><code>'=HYPERLINK("http://x")</code></td><td>Disarms automatic execution</td></tr>
<tr><td><code>-45</code> (numeric column)</td><td><code>-45</code></td><td>Preserves valid numeric values</td></tr>
<tr><td><code>sofa, couch</code></td><td><code>"sofa, couch"</code></td><td>Escapes embedded comma cleanly</td></tr>
<tr><td>UTF-8 accents / 中文</td><td>Leading <code>\uFEFF</code> BOM</td><td>Prevents Excel encoding garble</td></tr>
</tbody>
</table>

<h2>5. Pre-Share Hygiene Checklist for Teams &amp; Agencies</h2>
<p>Before emailing a search-log workbook to an external developer or attaching it inside Slack, confirm zero rows carry <code>STOPWORD_OR_PII</code>, <code>FORMULA_RISK</code>, or <code>INVALID_REDIRECT_URL</code> flags, and review public <a href="https://help.shopify.com/en/manual/online-store/search-and-discovery/synonyms" target="_blank" rel="noopener">Shopify import docs</a> or <a href="https://woocommerce.com/products/woocommerce-product-search/" target="_blank" rel="noopener">WooCommerce search settings</a> if loading synonyms automatically.</p>
<table>
<thead><tr><th>Hand-Off Check</th><th>Target</th><th>Verified Where</th></tr></thead>
<tbody>
<tr><td>Customer emails / PAN strings</td><td>0 rows</td><td><code>STOPWORD_OR_PII</code> pill</td></tr>
<tr><td>Dangerous formula prefixes</td><td>0 unescaped</td><td><code>FORMULA</code> KPI block</td></tr>
<tr><td>Unsafe redirect schemes</td><td>0 rows</td><td><code>INVALID_REDIRECT_URL</code> flag</td></tr>
<tr><td>High-vol zero-result gaps</td><td>Reviewed &amp; mapped</td><td><code>ZERO_RESULT_HIGH_VOL</code> filter</td></tr>
</tbody>
</table>

<h2>6. Handling Massive Exports Above 5,000 Rows</h2>
<p>Very busy stores occasionally export 25,000+ unique search strings across a full calendar year. Rather than feeding noisy one-hit typos into one giant sheet, pre-filter by <code>monthly_searches &gt;= 5</code> or audit the top 5,000 rows sorted descending by search volume. That tight slice covers virtually all commercially meaningful revenue demand while keeping browser parsing snappy and JSON rule lists lean for fast live matching.</p>
<p>After verifying the cleaned CSV, rerun your file once to confirm the <strong>CLEAN %</strong> indicator reads 100% before saving your quarterly archive. Keeping zero-defect baseline tables saves hours when onboarding new analysts or auditing search performance year over year.</p>
<h2>7. Spotting Bot Probes Inside Search Exports</h2>
<p>Automated vulnerability scanners routinely hit storefront search endpoints with strings containing SQL quotes, script brackets, or fake invoice numbers. Seeing those rows flagged early inside your local audit sheet stops teams from mistaking bot traffic for genuine shopper demand—keeping both your lost-revenue math and your synonym priorities accurate and grounded in real buyers.</p>
<h2>8. Step-by-Step Monthly Cleanup Workflow for Store Managers</h2>
<p>Download your previous 30-day search export as plain UTF-8 CSV, open SynBench Tab 3 locally without signing into any cloud spreadsheet, and click <strong>Upload Local CSV</strong>. Immediately review the four KPI tiles across the top: check <strong>ISSUES</strong> for missing fields or duplicate rows, inspect <strong>FORMULA</strong> for any cell beginning with spreadsheet operators, and scan flagged badges for unsafe redirect schemes or stray customer email strings.</p>
<p>Next, resolve high-volume unmapped rows directly by adding approved canonical targets, delete PII or bot rows completely, and click <strong>Export Safe CSV</strong> to generate a clean UTF-8 BOM file with neutralized formula prefixes. Store that verified snapshot inside your team’s quarterly folder alongside the exported JSON rule file so every stakeholder reviews the exact same clean data without opening raw untrusted exports inside Excel or desktop spreadsheet apps.</p>
<h2>9. Separating Seasonal Campaign Logs From Evergreen Hygiene</h2>
<p>Holiday flash sales, back-to-school drops, and clearance weekends generate short-lived spikes in gift phrases and bundle names that look completely different from everyday catalog browsing. Tag seasonal queries clearly inside the <code>notes</code> column so analysts avoid pruning evergreen product aliases simply because a one-week campaign boosted gift-card volume temporarily. Comparing matching calendar months year over year—rather than comparing November straight against January—produces far sharper merchandising priorities and cleaner CSV exports across multi-brand retail portfolios.</p>
<p>Before deleting any flagged duplicate query row, add its monthly search counts together and preserve the higher-volume canonical spelling in your target column. Keeping merged totals prevents analysts from accidentally underestimating real customer demand on high-margin items such as winter outerwear, solid wood furniture, or commuter cycling packs. Once every row passes formula, redirect, and PII validation, save a single clean archive alongside your monthly sales recap so leadership can trace how cleaner search logs translate directly into fewer dead-end shopper visits across desktop and mobile devices alike.</p>
<p><strong>Operational note:</strong> Local CSV screening supports merchandising hygiene and basic PII detection only. It does not certify regulatory GDPR, CCPA, or PCI DSS compliance.</p>
`,
  htmlZh: `
<p>站内搜索日志表看起来无害——无非是搜索词、结果数和点击量——可一旦把 5,000 行原始文件直接用 Excel 双击打开或发给外部团队，隐患就会立刻冒出来。顾客每天都可能不小心把订单号、邮箱或银行卡数字粘贴进搜索框，自动化扫描脚本也会往查询参数里加入 <code>=CMD</code> 公式前缀或异常跳转网址。未做清洗就直接发送给外部，极易伤到办公电脑和客户隐私。</p>
<p>本文拆解 SynBench 在浏览器内存中解析的八列 RFC 4180 标准表头、全部七类自动预警标记，以及如何安全导出防公式、带 UTF-8 BOM 的干净表格。</p>

<h2>1. 搜索日志审核专用八列标准表头</h2>
<p>遵循 <a href="https://datatracker.ietf.org/doc/html/rfc4180" target="_blank" rel="noopener">RFC 4180 CSV 标准</a>，兼容 Shopify、WooCommerce、GA4 等平台导出的带引号、内含逗号以及不同换行的日志表：</p>
<table>
<thead><tr><th>列名</th><th>类型</th><th>示例值</th><th>审核用途</th></tr></thead>
<tbody>
<tr><td><code>query</code></td><td>文本</td><td><code>trainers</code></td><td>必填校验、泛词与隐私扫描</td></tr>
<tr><td><code>monthly_searches</code></td><td>数值</td><td><code>1840</code></td><td>按月搜量排定修复优先级</td></tr>
<tr><td><code>results_count</code></td><td>数值</td><td><code>0</code></td><td>找出真正零结果死角</td></tr>
<tr><td><code>clicks</code></td><td>数值</td><td><code>12</code></td><td>观察搜索后互动热度</td></tr>
<tr><td><code>synonym_target</code></td><td>文本</td><td><code>sneakers</code></td><td>检测重复映射冲突</td></tr>
<tr><td><code>redirect_url</code></td><td>文本</td><td><code>/collections/sneakers</code></td><td>核查相对路径或 HTTPS 安全性</td></tr>
<tr><td><code>group_id</code></td><td>文本</td><td><code>sg-sneaker</code></td><td>定位相互矛盾的规则组编号</td></tr>
<tr><td><code>notes</code></td><td>文本</td><td><code>UK buyer term</code></td><td>运营备注与公式前缀检测</td></tr>
</tbody>
</table>

<h2>2. 七类异常标记的触发规则与修复动作</h2>
<p>对照 <a href="https://owasp.org/www-community/attacks/CSV_Injection" target="_blank" rel="noopener">OWASP 表格公式注入防护</a>、<a href="https://www.pcisecuritystandards.org/standards/pci-dss/" target="_blank" rel="noopener">PCI DSS 隐私卫生标准</a> 与 <a href="https://owasp.org/www-project-web-security-testing-guide/" target="_blank" rel="noopener">OWASP 跳转安全检查项</a>，逐行输出明确标记：</p>
<table>
<thead><tr><th>异常标记</th><th>触发条件</th><th>潜在风险</th><th>处理建议</th></tr></thead>
<tbody>
<tr><td><code>FORMULA_RISK</code></td><td>以 <code>= + - @ \t \r</code> 开头</td><td>打开表格触发危险公式执行</td><td>安全导出自动前置单引号</td></tr>
<tr><td><code>MISSING_FIELD</code></td><td>搜索词为空或数字非法</td><td>导致后续导入解析中断</td><td>补齐内容或删除残缺行</td></tr>
<tr><td><code>DUPLICATE_QUERY</code></td><td>忽略大小写后搜索词重复</td><td>重复计算月搜量并引起混乱</td><td>合并到同一行保留准确计数</td></tr>
<tr><td><code>SYNONYM_COLLISION</code></td><td>同词指向不同目标或不同组</td><td>线上搜索排序反复跳变</td><td>统一指定唯一主目标</td></tr>
<tr><td><code>STOPWORD_OR_PII</code></td><td>裸泛停用词、邮箱或疑似卡号</td><td>噪声污染或误泄客户隐私</td><td>发给外部前彻底删除该行</td></tr>
<tr><td><code>ZERO_RESULT_HIGH_VOL</code></td><td>结果数为 0、月搜 ≥ 50 且未映射</td><td>白白流失高意向订单</td><td>补齐同义词或安全跳转</td></tr>
<tr><td><code>INVALID_REDIRECT_URL</code></td><td>非站内相对路径或 <code>javascript:</code></td><td>外部跳转风险或脚本隐患</td><td>改为 <code>/路径</code> 或 <code>https://</code></td></tr>
</tbody>
</table>

<h2>3. 为什么纯浏览器内存处理比在线转换站更安全</h2>
<p>把原始店铺搜索词上传到来源不明的免费在线表格站，很可能意外泄露客户邮箱、内部货号和尚未公开的选品热度。结合 <a href="https://gdpr.eu/what-is-gdpr/" target="_blank" rel="noopener">GDPR 最小化原则</a> 与 <a href="https://oag.ca.gov/privacy/ccpa" target="_blank" rel="noopener">CCPA 隐私指引</a>，直接在本地标签页内存里处理，关闭网页立刻清空，零上传更安心：</p>
<table>
<thead><tr><th>处理方式</th><th>文件是否离开本机</th><th>公式安全转义</th><th>审核速度</th></tr></thead>
<tbody>
<tr><td>普通免费在线转换网站</td><td>会上传（有风险）</td><td>很少提供</td><td>排队且依赖网速</td></tr>
<tr><td>Excel 直接双击打开</td><td>不会上传</td><td>可能直接执行公式</td><td>快但存在风险</td></tr>
<tr><td><strong>SynBench Pro（本地内存）</strong></td><td><strong>绝不上传</strong></td><td><strong>自动单引号 + UTF-8 BOM</strong></td><td><strong>5,000 行毫秒级完成</strong></td></tr>
</tbody>
</table>

<h2>4. 安全导出的三大细节：防乱码、防公式、保负数</h2>
<p>导出的安全 CSV 会在开头写入 UTF-8 BOM（<code>\uFEFF</code>），让 Excel 直接打开中文和外文重音字母都不乱码；严格遵循 <a href="https://datatracker.ietf.org/doc/html/rfc4180" target="_blank" rel="noopener">RFC 4180</a> 给包含逗号的单元格加双引号；并仅针对非纯负数的公式开头补单引号。兼顾 <a href="https://support.google.com/docs/answer/40608" target="_blank" rel="noopener">Google Sheets 导入习惯</a> 与 <a href="https://developer.mozilla.org/en-US/docs/Web/API/File" target="_blank" rel="noopener">MDN 本地文件读取标准</a>：</p>
<table>
<thead><tr><th>原始单元格</th><th>安全导出结果</th><th>处理原因</th></tr></thead>
<tbody>
<tr><td><code>=HYPERLINK("http://x")</code></td><td><code>'=HYPERLINK("http://x")</code></td><td>阻断表格软件自动执行公式</td></tr>
<tr><td><code>-45</code>（数值列）</td><td><code>-45</code></td><td>正常保留合法负数</td></tr>
<tr><td><code>sofa, couch</code></td><td><code>"sofa, couch"</code></td><td>正确包裹内含逗号文本</td></tr>
<tr><td>中文与重音字符</td><td>文件头加 <code>\uFEFF</code></td><td>避免 Excel 打开出现乱码</td></tr>
</tbody>
</table>

<h2>5. 发给外包或同事前的四项收尾核对</h2>
<p>发邮件或上传协作工具前，对照 <a href="https://help.shopify.com/en/manual/online-store/search-and-discovery/synonyms" target="_blank" rel="noopener">Shopify 同义词导入说明</a> 与 <a href="https://woocommerce.com/products/woocommerce-product-search/" target="_blank" rel="noopener">WooCommerce 搜索配置项</a> 核对一遍：</p>
<table>
<thead><tr><th>发送前检查</th><th>合格标准</th><th>查看位置</th></tr></thead>
<tbody>
<tr><td>客户邮箱与长数字</td><td>0 行残留</td><td><code>STOPWORD_OR_PII</code> 标记</td></tr>
<tr><td>危险公式前缀</td><td>0 处未转义</td><td>顶部 FORMULA 统计卡</td></tr>
<tr><td>不安全跳转协议</td><td>0 行异常</td><td><code>INVALID_REDIRECT_URL</code> 标记</td></tr>
<tr><td>高搜量零结果词</td><td>已全部核查映射</td><td><code>ZERO_RESULT_HIGH_VOL</code> 标记</td></tr>
</tbody>
</table>

<h2>6. 日志超过 5,000 行怎么拆更省力</h2>
<p>访问量很大的老店，一年累计的去重搜索词可能超过两万行。不要把只出现过一次的冷门错别字一股脑全放进去，建议先按“月搜索量 ≥ 5 次”过滤，或按搜索量降序截取前 5,000 行。这部分通常已经覆盖绝大多数真正影响成交的搜索需求，审核速度飞快，产出的同义词规则也更精炼好维护。</p>
<p>清理完并导出安全版本后，不妨重新粘贴检查一遍，看到 <strong>CLEAN %</strong> 显示 100% 再存进季度文件夹，以后新员工接手或做年度复盘都非常省心。</p>
<h2>7. 顺手识别机器人探测词，避免误判需求</h2>
<p>电商网站的搜索框常被自动化扫描程序填入带引号、括号甚至假订单号的探测请求。提前在本地表格里识别并删掉这些无效行，既能防止团队把机器人噪声误算成真实买单需求，也能让月度流失营收估值更加踏实可信。</p>
<h2>8. 店铺负责人五分钟月度清理步骤</h2>
<p>导出过去 30 天的纯 UTF-8 搜索日志表后，直接打开 SynBench 第 3 页签点击上传本地文件。先看顶部四个核心统计块：检查异常总数定位重复和缺项，确认公式风险数字，再把带有不安全跳转地址或客户邮箱的行逐一清除。对于月搜量超过 50 次却返回零结果的重点商品词，立即补齐主目标并备注所属类目。</p>
<p>全部处理妥当后，点击导出安全 CSV 生成开头带 UTF-8 BOM、危险前缀已加单引号保护的干净表格。把这份安全表格与配套的 JSON 规则文件放在同一季度文件夹内备份。下次需要向团队同步或给外包交接时，直接发送这份审核过的干净版本，彻底告别未经检查就把原始导出表丢进办公软件的历史习惯。</p>
<p><strong>使用边界说明：</strong>本地日志筛查仅用于运营卫生与基础隐私提醒，不构成 GDPR、CCPA 或 PCI DSS 等官方合规认证。</p>
`,
  faqsEn: [
    ['How many rows can SynBench audit inside the browser?', 'Free users can preview up to 20 rows; SynBench Pro ($19 one-time) unlocks up to 5,000 rows parsed locally in browser RAM.'],
    ['Are my uploaded CSV search logs sent to any server?', 'Never. Parsing, flagging, and UTF-8 BOM safe CSV exports all happen strictly inside your browser tab.'],
    ['What does FORMULA_RISK mean?', 'It warns that a text cell starts with =, +, -, @, tab, or carriage return, which spreadsheet apps could interpret as an executable formula.'],
    ['Does safe export preserve negative numbers in numeric columns?', 'Yes. Pure negative numbers like -45 inside numeric columns remain untouched while dangerous text prefixes get a leading apostrophe.'],
    ['Why does SynBench flag emails and 15–16 digit numbers in queries?', 'Shoppers occasionally paste personal contact details or card numbers into search bars; removing them protects privacy before sharing spreadsheets.'],
    ['Why is UTF-8 BOM added on export?', 'Adding \\uFEFF ensures Microsoft Excel displays accented and CJK characters cleanly without mojibake.'],
  ],
  faqsZh: [
    ['SynBench 一次最多能审核多少行搜索日志？', '免费版支持预览最多 20 行；升级 Pro（$19 一次买断）后可在浏览器本地内存中审核并安全导出最多 5,000 行。'],
    ['上传的 CSV 文件会被传到服务器吗？', '绝不会。解析、检测异常与导出带 UTF-8 BOM 的安全文件全部在您自己的浏览器标签页里完成。'],
    ['FORMULA_RISK 标记是什么意思？', '说明该单元格以 =、+、-、@、制表符或回车开头，用 Excel 等软件打开时可能被误当成公式执行。'],
    ['安全导出会把合法的负数也加上单引号吗？', '不会。数值列里像 -45 这样的纯负数会被正常保留，只针对危险文本开头补加单引号。'],
    ['为什么要拦住搜索词里的邮箱和 15–16 位数字？', '顾客有时会误把联系方式或卡号粘贴进搜索框，提前标出来可以防止团队分享表格时意外泄露隐私。'],
    ['导出文件开头为什么要加 UTF-8 BOM？', '加入 \\uFEFF 可以让 Excel 直接打开包含中文和重音字符的表格时保持显示正常，不会变成乱码。'],
  ],
};
