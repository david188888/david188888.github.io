<!-- ANCHOR
主旨：AI 把法律工作变便宜后，省下的钱归谁由两道价格决定；增长最快的 Harness 层护城河最弱，长期留住价值的是离结果最近、能把律师经验变成可调用知识的环节。中国资本进不了律所，机会在持牌调解加科技的批量纠纷处置。
不写：第 6 章情景推演；数据缺口与跟踪链接；3.4 定价细表与一线反馈长表；5.1 地方试点细节；3.2 各公司融资与客户数细节；第 4 章普惠、UPL 与特权风险
结尾意图：我希望带走的判断是：了解了legal ai 目前的格局和每个部分的竞争和发展潜力，以及理解了我说的知识获取，数据飞轮的重要性。
确认时间：2026-12-14
-->
---
title: "Legal AI 的钱会落在哪一层"
date: "2026-12-14"
language: zh
excerpt: "AI 让法律工作变便宜以后，省下的钱归谁，取决于律所怎么向客户收费、工具公司怎么向律所收费。本文把中美 Legal AI 拆成五层，逐层看谁在收钱、能守住多少，并用知识捕获这把尺子衡量各层的长期潜力。"
tags:
  - AI
  - Legal Tech
  - Investment
---

*本文整理自我在 IOSG Ventures 实习期间做的 Legal AI 行业研究，资料截至 2026 年 12 月 8 日，全部来自公开信息，没有使用任何公司的内部数据。*

**AI 让一单法律工作的成本下降以后，省下的钱归谁，取决于律所怎么向客户收费、工具公司怎么向律所收费这两道价格。美国眼下收入涨得最快的是 Harvey、Legora 所在的 Harness 层，这一层的护城河却最弱。长期能留住价值的，是离结果最近、能把律师处理案件的经验沉淀成机器可调用知识的环节。中国律所不能引进外部资本，美国服务层的路走不通，最值得看的是持牌调解加科技的批量纠纷处置。**

我把公司公告、财报会、监管文件、艾瑞的行业白皮书和一线律师在 Reddit 上的讨论对了一遍。不少关键数字仍然只有公司口径，文中遇到时会标出来。

## 先看 MSO，资本怎样合法进入律所

律师、医生这类强监管行业有一条老规矩。为了不让商业利益左右专业判断，==red|大多数地方禁止非执业人士持有律所或诊所的股权，也禁止和非执业人士分专业服务费==。结果是律所很难拿 VC 的钱做重投入的技术研发，也没法作为股权标的被外部公司收购。

MSO（Management Services Organization）是为打破这个僵局设计的双实体结构，==red|受监管的专业执业和不受监管的商业运营被拆成两家法律上独立的公司==。律所本体仍然百分之百由持牌律师持有，只做必须有执业资格的事，出具法律意见、代理案件、签字并承担法定责任。MSO 管理公司可以由非律师创始人、VC 或科技公司控股，装着所有不需要牌照的资产，包括品牌、自研 AI 系统、获客、场地、行政和财务。

两家公司靠长期服务合同绑在一起。客户和持牌律所签约、付费，律所再以技术授权费、品牌使用费和管理服务费的名义付钱给 MSO。外部资本在法律上不拥有律所，却可以投资甚至并购握有技术和商业价值的 MSO。

这套结构有红线。==purple|MSO 不能插手具体的法律判断==，管理费一般按公允市场价定，比如固定费用或成本加成，不能直接按律所营收抽成。保密义务、利益冲突审查和美国各州互不统一的监管细则依然有效，跨州扩张的合规成本很高。

Crosby 是现成的例子。律所 Crosby Legal PLLC 签客户、承担执业责任，技术公司 Crosby Legal, Inc. 开发 agent、接受 VC 投资，两者之间签服务与许可协议，参照的是已关停的 Atrium 的做法（[Artificial Lawyer](https://www.artificiallawyer.com/2026/06/18/the-crosby-story-with-co-founder-ryan-daniels/)）。

## 中美差距在规模，也在谁付钱

美国头部两家公司今年收入合计超过 6 亿美元，Harvey 的 ARR 超过 4 亿美元，Legora 超过 2 亿美元。这已经接近中国法律 AI 到 2030 年的预计全年产值，约 50.2 亿元人民币，合 7 亿美元左右（[艾瑞白皮书](https://pdf.dfcfw.com/pdf/H3_AP202611261832065636_1.pdf)）。中国没有一家创业公司公开 ARR，唯一有审计数据的华宇元典 2025 年营收 2,391 万元，亏损 1,289 万元（[华宇软件公告](http://static.cninfo.com.cn/finalpage/2026-11-13/1225671947.PDF)）。

^[美国法律服务市场约 4,000 亿美元，全球 Legal AI 软件一年只有约 6.5 亿美元。中国律所端的法律科技只有 6.7 亿元，不到 Harvey 一家收入的四分之一。]

付钱的人也不一样。美国的 Legal AI 主要卖给律所和企业法务，由律所买来给律师用。中国法律科技（含 AI）的钱 58.7% 来自企业，29.0% 来自法院，律所只占 10.3%，个人占 2.1%（艾瑞，2026 年占比）。

差距的根源是人工价格。美国律师按小时收费，2025 年费率又涨了 9.6%（[Global Legal Post](https://www.globallegalpost.com/news/us-firms-see-revenue-grow-in-2025-driven-by-rising-billing-rates-and-demand-study-1006740245)），AI 每省一小时都值钱。中国律师从 2016 年的 32.8 万人增加到 2025 年的 83 万人，企业常年法律顾问费在往下走（[虎嗅](https://www.huxiu.com/article/4869791.html)）。==red|人工便宜，AI 能省的钱就少。==

中国传统律所也很难成为 Legal AI SaaS 的好客户。多数律所实行提成制，合伙人各自决策，没有统一的 IT 预算去买机构级 AI，面向律师个人的法律 AI 工具年费大约 300 到 700 元（[虎嗅](https://m.huxiu.com/article/4893572.html)）。国浩、观韬等头部律所已经出现机构级采购，说明客户在分层。中国 Legal AI 赚钱主要靠企业法务部门，增长最快的是金融机构的批量纠纷处置，AI 批量生成文书、推进调解和诉讼，按件或按回款收费，客户为结果付钱。

## 三方两价决定省下的钱归谁

AI 让律所干一单活的成本下降。省下的钱流向哪里，由两道价格决定。

```text
客户 → 付律师费（价格一）→ 律所 → 付工具费（价格二）→ Legal AI 公司
```

价格一是客户付给律所的钱。按小时收费时，律所少干几小时就少收几小时，省下的钱归客户。按件或按结果收费时，价格不变、成本下降，省下的钱归律所。

价格二是律所付给工具公司的钱。按席位收费，工具公司只拿固定费用，按小时收费的律所还会压价，收入有上限。按用量或按结果收费，工具公司才能分到省下的钱。==red|所以工具公司最好的客户是按结果收费的律所，或者干脆自己按结果定价。==后面看每一层、每一类公司，都会回到这两道价格。

## 五层价值链

我把行业拆成五层，从公共知识到签字担责。

<figure class="insight-table">
  <table>
    <thead>
      <tr><th>层</th><th>做什么</th><th>例子</th></tr>
    </thead>
    <tbody>
      <tr><td>内容与数据</td><td>公共的法律知识。数据库把判例、法规整理加注后卖订阅，所有律所买到的都一样。AI 回答时实时查这里，引用才可靠</td><td>Westlaw、北大法宝</td></tr>
      <tr><td>模型</td><td>通用的理解和写作能力</td><td>Claude、GPT、Kimi</td></tr>
      <tr><td>Harness</td><td>把模型、律所文件和法律数据库接在一起，做成律师能直接用的流程，比如审合同、尽调、团队协作和权限管控。卖给律师提效，不交付结果、不担责</td><td>Harvey、Legora</td></tr>
      <tr><td>记录系统</td><td>律所私有的数据，本所客户的案卷、合同、证据，以及谁能看的权限</td><td>iManage、Clio</td></tr>
      <tr><td>服务</td><td>持牌律所，交付结果、签字担责</td><td>传统律所、KPMG Law US、AI 原生律所 Crosby</td></tr>
    </tbody>
  </table>
</figure>

内容层和记录系统最容易混。内容层是公共知识，回答法律怎么规定，所有律所买到的都一样。记录系统是律所私有的，装的是这个客户的这份合同，受保密义务约束。AI 处理一单具体的活两样都要用，查法规靠内容层，读客户材料靠记录系统。当下的交付质量取决于 Harness 做得好不好，以及律所内部的记录系统是否完整、准确。

^[但是记录系统里有大量文件和记录，不代表相关的经验被存下来了。]

整个分析有两个前提。法律责任由签字的律师和律所承担，AI 只能辅助，最终交付必须经过持牌律所。美国外部资本可以通过 Arizona ABS 或 MSO 进入律所，中国暂时不行。

^[这个取决于 Legal AI 公司除了卖工具和服务费之外，能不能赚到法律服务本身的钱。]

## 护城河的标准是知识捕获

模型能力在商品化，公共法源人人可买。稀缺、别人买不到的，是律师处理具体事项时的判断，这一条该不该改、让到哪一步、哪类证据能多赔。这些经验大多在律师脑子里，没有写进文件。==red|谁能把律师的隐性经验变成机器可以调用的知识，谁才有技术上的差异化。==只改进 Harness，只能在体验和流程上领先，构不成强护城河。

知识捕获需要三个条件，环环相扣。

1. **带结果标签的私有数据是原料。** 权威法源之外，还要知道合同最后谈成什么样、案子赔了多少、专利有没有授权。没有结果，就判断不了哪种做法更好。
2. **知识管理负责加工。** 把律师的修改、理由、偏好和谈判立场整理成 playbook、skills、知识图谱或评测集，让机器能检索、能复用。
3. **数据飞轮带来复利。** 产品在真实工作里被使用，律师纠正，纠正被沉淀下来，下一单更准、律师花的时间更少，成本降下来又能接更多业务。

飞轮要一直转下去，还得留住客户，持续迭代使用体验和模型能力，并拿住客户的信任。飞轮的价值也有高低，==brown|标准化的批量案件也能积累数据，最稀缺的是疑难案件和资深律师的处理轨迹==。

## 每层谁在收钱，能守住多少

<figure class="insight-table">
  <table>
    <thead>
      <tr><th>层</th><th>代表公司</th><th>收费方式</th><th>可防御性</th></tr>
    </thead>
    <tbody>
      <tr><td>内容与数据</td><td>Thomson Reuters、LexisNexis，中国有北大法宝、威科</td><td>订阅、授权</td><td>中。公开判例已被模型厂商的检索索引覆盖，二手资料和编辑内容仍有壁垒</td></tr>
      <tr><td>模型</td><td>Anthropic、OpenAI，开源权重的 Kimi、Nemotron</td><td>Token、企业席位</td><td>低（对法律场景而言）。同一律所可以同时买好几家</td></tr>
      <tr><td>Harness</td><td>Harvey、Legora、垂直 Legal AI</td><td>按席位年费，2026 年开始叠加按用量计费</td><td>中。迁移成本来自工作流和团队习惯，正被模型厂商和大所自建侵蚀</td></tr>
      <tr><td>记录系统</td><td>iManage、NetDocuments、Relativity、Everlaw、Clio、Ironclad</td><td>订阅、按数据量</td><td>高。持有数据和权限链，2026 年多家把 AI 内置进平台价格</td></tr>
      <tr><td>服务</td><td>传统律所、AI 原生律所、MSO 结构律所</td><td>按小时、固定收费、风险代理</td><td>取决于牌照和单位经济</td></tr>
    </tbody>
  </table>
</figure>

<figure class="supply-chain-diagram">
  <div class="supply-chain-diagram-scroll">
    <svg
      aria-labelledby="legal-squeeze-title legal-squeeze-description"
      class="supply-chain-diagram-svg"
      role="img"
      viewBox="0 0 1120 580"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="legal-squeeze-title">Harness 层被三面挤压</title>
      <desc id="legal-squeeze-description">
        模型厂商、记录系统和内容巨头都在向中间的 Harness 层延伸，Harness 层反过来向记录层和模型层延伸，并把工具卖给服务层的律所。
      </desc>
      <defs>
        <marker id="legal-arrow" markerHeight="8" markerWidth="8" orient="auto-start-reverse" refX="8" refY="4" viewBox="0 0 8 8">
          <path class="supply-chain-arrow" d="M 0 0 L 8 4 L 0 8 z" />
        </marker>
      </defs>

      <text class="supply-chain-heading" x="40" y="50">Harness 层被三面挤压</text>
      <text class="supply-chain-subheading" x="40" y="78">实线是向邻层延伸，虚线是钱的流向</text>

      <g class="supply-chain-node">
        <rect height="70" rx="14" width="240" x="440" y="110" />
        <text x="560" y="140">模型</text>
        <text class="supply-chain-node-small" x="560" y="164">Anthropic、OpenAI</text>
      </g>

      <g class="supply-chain-node">
        <rect height="70" rx="14" width="260" x="40" y="250" />
        <text x="170" y="280">记录系统</text>
        <text class="supply-chain-node-small" x="170" y="304">iManage、Clio、Relativity</text>
      </g>

      <g class="supply-chain-node supply-chain-node-bottleneck">
        <rect height="70" rx="14" width="240" x="440" y="250" />
        <text x="560" y="280">Harness</text>
        <text class="supply-chain-node-small" x="560" y="304">Harvey、Legora</text>
      </g>

      <g class="supply-chain-node">
        <rect height="70" rx="14" width="260" x="820" y="250" />
        <text x="950" y="280">内容与数据</text>
        <text class="supply-chain-node-small" x="950" y="304">Thomson Reuters、LexisNexis</text>
      </g>

      <g class="supply-chain-node supply-chain-node-demand">
        <rect height="70" rx="14" width="240" x="440" y="430" />
        <text x="560" y="460">服务</text>
        <text class="supply-chain-node-small" x="560" y="484">传统律所、AI 原生律所</text>
      </g>

      <path class="supply-chain-flow" d="M 530 180 V 248" marker-end="url(#legal-arrow)" />
      <text class="supply-chain-subheading" text-anchor="end" x="520" y="220">skill、plugin、connector</text>
      <path class="supply-chain-flow" d="M 590 250 V 182" marker-end="url(#legal-arrow)" />
      <text class="supply-chain-subheading" x="602" y="220">自有模型 Tenet</text>

      <path class="supply-chain-flow" d="M 300 272 H 438" marker-end="url(#legal-arrow)" />
      <text class="supply-chain-node-small" x="370" y="262">AI 内置平台</text>
      <path class="supply-chain-flow" d="M 440 300 H 302" marker-end="url(#legal-arrow)" />
      <text class="supply-chain-node-small" x="370" y="324">Vault、Portal</text>

      <path class="supply-chain-flow" d="M 820 285 H 682" marker-end="url(#legal-arrow)" />
      <text class="supply-chain-node-small" x="750" y="275">打包进订阅</text>

      <path class="supply-chain-risk-flow" d="M 560 320 V 428" marker-end="url(#legal-arrow)" />
      <text class="supply-chain-subheading" x="574" y="380">卖工具，即价格二</text>

      <text class="supply-chain-subheading" x="40" y="550">记录系统也在吞并内容层，Clio 以 10 亿美元收购了法律数据库 vLex</text>
    </svg>
  </div>
  <figcaption>
    Harness 层坐在中间，上游的模型、旁边的记录系统和内容巨头都在往这一层延伸。服务层在最下方，只有它需要签字担责
  </figcaption>
</figure>

2026 年各层都在往邻层伸手。模型厂商用 skill、plugin、connector 往 Harness 推。记录系统也在往 Harness 推，Relativity 把平台改名为 Relativity aiR，Everlaw 把自己定位成证据层。Harvey 和 Legora 反过来用 Vault、Portal 往记录层走，Harvey 还用自有模型 Tenet 往模型层走。被几方同时挤压的是 Harness 层。

服务层是唯一要签字担责的层。2026 年新增资本在这里最集中，AI 原生律所融资合计约 3 亿美元，PE 做的 MSO 交易也在增多，但金额仍不及 Harvey、Legora 两家合计的 11 亿美元。进入服务层要先解决牌照、ABS 或 MSO 结构和保险，其他层的公司扩张时都没有跨进来。

^[AI 原生律所本质上属于服务层，但它把 Harness、内部知识管理和记录系统深度整合进自己的法律服务流程，交付的是法律服务结果。]

独立基准上，法律专用配置并不比顶级通用模型强。在 Vals Legal Research Bench 公开集上，Astra for Law 6.2 得 53.85%，通用的 Claude Opus 5 得 55.29%（[OrcaRouter](https://www.orcarouter.ai/blog/astra-for-law-6-2-legal-intelligence)）。检索、起草这类一个人就能做完的任务，溢价正在被模型厂商拿走，一线律师也常抱怨 Harvey、Legora 的文风不如直接用 Claude。成本同样受上游限制。据报道，Harvey 的 agent token 消耗半年涨了 14 倍，毛利率一度为负，之后转向基于 Kimi K3 的自有模型 Tenet（[Beri](https://www.beri.net/article/harvey-negative-gross-margin-open-weight-pivot-agentic-ai-seat-pricing-renewal)）。

^[说明 Harness 那一层的技术壁垒不够硬，无法证明它在法律问题上比通用模型更聪明。]

有三类团队任务仍然留在 Harness 层，它们靠的是组织层面的基础设施，跟模型强弱关系不大。

- 批量表格化尽调，几百份合同用同一个问题过一遍，结果整理成一张表。
- 按事项组织的权限管理。
- 多模型切换。大所常同时代理互为竞争对手的 AI 公司，客户可能禁止数据流经某一家的模型，绑定单一模型厂商的产品做不到。

按知识捕获的标准看，各层潜力差别很大。

- **内容与数据**握有几十年的专家标注，但那是人人可买的公共知识。AI 打包进订阅后增长加快，Thomson Reuters 法律板块有机增长 9%，LexisNexis 称迎来史上最快增长，它们也是收购 AI 产品的主要买家，Thomson Reuters 2023 年以 6.5 亿美元收购了 Casetext。
- **模型厂商**在法律上的收入很少，要的是律师的入口。Astra for Law 通过 FDE 和律所合作，有机会接触律所的经验。
- **Harness** 坐在律师的工作流里，看得到律师的修改和纠正，有条件做知识捕获，但目前留住客户靠的是协作、权限和多模型。其中垂直 Legal AI 离结果最近，飞轮最有可能转起来，限制是单一业务线的天花板。
- **记录系统**握有私有数据和权限链，客户换系统的成本最高。文件堆满不等于经验被存下来，知识管理决定它能不能做大。
- **服务层**天花板最高，也最有可能把律师的经验迭代进流程，但单件经济只在低复杂度业务跑通，还受牌照、保险和监管约束。

## 美国的六类玩家

大多数州遵循 ABA Model Rule 5.4，限制非律师持有律所股权、分享律师费。外部资本进入有两条路。Arizona ABS 允许直接成为律所股东，截至 2026 年 4 月已批准超过 150 家，KPMG Law US 就是这样开业的（[Washington Times](https://www.washingtontimes.com/news/2026/apr/27/arizona-model-allowing-non-lawyers-law-firms-shakes-legal-profession/)）。更主流的是投资律所背后的 MSO，Holland & Knight 一家律所 2026 年前 9 个月就经手了 35 单（[NYSBA](https://nysba.org/?p=309757)）。反方向上，Illinois、Colorado 已经立法收紧，MSO 也还没经过法院检验（[Yale Law Journal](https://yalelawjournal.org/index.php/forum/private-equitys-law-firm-workaround-msos-rule-54-and-the-governance-gap)）。

<figure class="insight-table">
  <table>
    <thead>
      <tr><th>类别</th><th>做什么，怎么收钱</th><th>代表</th><th>钱留得住吗</th></tr>
    </thead>
    <tbody>
      <tr><td>法律内容巨头</td><td>提供可引用、可核验的权威法源，AI 打包进内容订阅</td><td>Thomson Reuters CoCounsel、LexisNexis Protégé</td><td><strong>高</strong>。判例原文已经公开，壁垒是几十年积累的标注层，包括判例摘要和分类体系、KeyCite 与 Shepard's 引证标记、实务指南，以及维护它们的专家团队</td></tr>
      <tr><td>AI 法律工作台</td><td>把模型能力整合进法律业务流程，按席位年费，叠加用量计费</td><td>Harvey（ARR 超 4 亿美元，估值 155 亿美元）、Legora（ARR 超 2 亿美元，估值 88 亿美元）</td><td><strong>中</strong>。收入增长最快，利润受上游模型成本限制，又被模型厂商、记录系统、内容巨头三面挤压</td></tr>
      <tr><td>模型厂商的法律版</td><td>让律师直接用通用大模型完成法律工作，随企业版附带</td><td>Claude for Legal、Astra for Law</td><td><strong>低</strong>（只看法律收入）。要的是律师的入口，既是工作台的供应商，也是对手</td></tr>
      <tr><td>垂直 Legal AI</td><td>只做一条业务线或一类任务，按席位或按案件收费</td><td>EvenUp、Eve、Supio（人身伤害与原告诉讼），Solve Intelligence（专利），Spellbook（合同）</td><td><strong>中高</strong>。离结果最近，数据飞轮最有可能转起来，限制是单一业务线的规模天花板</td></tr>
      <tr><td>记录系统加 AI</td><td>掌握律所或企业真实发生过的业务数据，AI 计入平台价格</td><td>Clio（ARR 超 5 亿美元）、Ironclad（ARR 超 2 亿美元）、iManage、Relativity、Everlaw</td><td><strong>高</strong>。换系统成本最高，知识管理决定能不能做大</td></tr>
      <tr><td>AI 原生律所</td><td>直接交付法律结果、签字担责，按份、固定收费或风险代理</td><td>Crosby、Norm Law、Manifest、Lawhive</td><td><strong>天花板最高</strong>。唯一直接拿法律服务费的一类，单件经济只在低复杂度业务跑通，续约率无一家公开</td></tr>
    </tbody>
  </table>
</figure>

EvenUp 服务人身伤害领域的原告律所，从病历和账单自动生成索赔函、估算赔偿额，服务 2,000 多家律所，估值超过 20 亿美元（[Dealroom](https://app.dealroom.co/news/feed/evenup-raises-385m-valued-over-2b)）。原告律所按赔偿比例收费，EvenUp 帮客户把赔偿额做高，就直接提高了客户收入，客户愿意为结果付钱，这是价格二里最好的位置。Solve Intelligence 做专利撰写和审查答复，Sacra 估计它的 ARR 一年里从约 100 万美元涨到约 1,200 万美元，已经盈利（[Sacra](https://sacra.com/c/solve-intelligence)）。

^[相当于满足律师对于部分流程的特定需求。]

## AI 原生律所的账算得过来吗

==brown|标准化业务和单边申报已经跑通单件经济，复杂商事谈判还没有，续约率没有一家公开。==

<figure class="insight-table">
  <table>
    <thead>
      <tr><th>公司</th><th>业务与结构</th><th>估值或融资</th><th>规模信号（公司口径）</th></tr>
    </thead>
    <tbody>
      <tr><td>Crosby</td><td>成长期公司的商业合同，律所 PLLC 加技术公司 Inc.</td><td>估值 4 亿美元（2026 年 3 月）</td><td>连续 3 个季度收入环比翻倍，50 到 60 名律师</td></tr>
      <tr><td>Norm Law</td><td>金融机构合规、基金与交易，技术来自关联公司 Norm Ai</td><td>Norm Ai 估值 12 亿美元</td><td>65 名律师，29 名来自大所合伙人，已知大客户多为 Norm Ai 的投资方</td></tr>
      <tr><td>Manifest</td><td>企业移民签证，Arizona ABS</td><td>估值 7.5 亿美元</td><td>400 多家企业客户，今年以来增长 10 倍</td></tr>
      <tr><td>Lawhive</td><td>个人和小企业，Arizona ABS 加收购传统律所</td><td>估值 6.85 亿美元</td><td>年化收入超过 4,000 万美元（2026 年 10 月）</td></tr>
      <tr><td>General Legal</td><td>初创公司商业合同</td><td>融资 1,150 万美元</td><td>6 个月做到年化 200 万美元，律师从 14 名增至 24 名</td></tr>
    </tbody>
  </table>
</figure>

能省多少律师时间，取决于对面有没有讨价还价的对手。Manifest 的企业移民申请从 20 到 30 小时降到 20 分钟（CEO 播客，[First Round](https://review.firstround.com/podcast/why-the-ai-race-is-becoming-a-brand-race-dan-mishin-founder-ceo-of-manifest-os/)），Fearn 的专利申请从 30 到 40 小时降到最短 30 分钟（[GlobeNewswire](https://www.globenewswire.com/news-release/2026/09/23/3367529/0/en/ai-native-patent-firm-fearn-launches-to-take-on-the-billable-hour-in-a-14b-market.html)），单边申报大致降到原来的 1% 到 5%。商业合同要跟对方来回谈，降幅小得多。Crosby 在 30 份合同的受控试验里，把 NDA 审阅从 17.9 分钟压到 4.7 分钟，MSA 从 91 分钟压到 18 分钟，起点已经是 AI 辅助后的时间（[Crosby 博客](https://crosby.ai/blog/how-we-do-evals-at-crosby)）。General Legal 的 MSA 全流程含谈判，从 8 到 10 小时降到 2.2 小时（[Artificial Lawyer](https://www.artificiallawyer.com/2026/03/31/how-do-ai-native-law-firms-work/)）。

固定收费下，省下的钱归律所，多轮拉锯的亏损也归律所。价格锚已经形成，审 NDA 约 250 美元，审标准合同约 500 美元，全流程谈判约 1,000 美元（[AI Native Map](https://ainativemap.com/flat-fee-startup-lawyers/)）。有业务口径的利润率只有 General Legal 一家，约 40% 到 50%。Eudia、Fearn 自称 80% 以上，未经审计，Fearn 上线三个月就提价，还取消了未获授权退款的保证。Crosby 的 CEO 也承认，有单子因为低估复杂度而亏本。

责任开始由保险兜底。Crosby 2026 年 11 月买到 500 万美元的 AI agent 责任险，由劳合社承保人 Testudo 出单，之后约 20% 的律师助理类任务取消了律师审核，每天省约 36 个律师小时。agent 与律师的配比现在是 1 比 1，目标是年底做到 15 比 1（[Crosby 博客](https://crosby.ai/blog/ai-agent-insurance)）。争议点在于，决定 AI 什么时候需要人工介入的变成了承保人，律协没有参与。

## Harvey 和 Legora 赢在多人协作

Legora 底层就是 Claude，两家和模型厂商的区别落在两件事上。一是工作围绕一个事项组织，还是围绕一个人组织。二是律所的数据和权限归谁管。==red|对单个律师、小所和企业法务的通用工作，模型厂商的产品已经够用，而且便宜得多。需要多人协作、权限隔离和客户共享的大所事项，Harvey、Legora 仍有明显优势。==这也是 Legora 把企业法务做到新业务四成以上、Harvey 继续往记录层延伸的原因。

四家之间既是供应关系也是竞争关系。OpenAI 明确说 Harvey、Legora 会作为 API 客户在 Astra for Law 上开发（[LawSites](https://lawnext.com/2026/09/openai-releases-astra-for-law-a-gpt-6-model-configured-for-legal-work.html)）。Legora 的助手、文档审阅和工作流都跑在 Claude 上（[Anthropic](https://www.anthropic.com/customers/legora)）。Harvey 是多模型平台，本身又是 Claude for Legal 的连接器之一，2026 年 8 月还发布了基于开源权重 Kimi K3 后训练的 Tenet，降低对单一模型厂商的依赖。

大所采购买的是批量尽调和按事项组织的协作空间。Addleshaw Goddard 选 Harvey 的理由就是 matter spaces，Fieldfisher 试点 6 周后选了 Legora（[Artificial Lawyer](https://www.artificiallawyer.com/2026/11/09/addleshaw-goddard-picks-harvey-fieldfisher-opts-for-legora/)）。一线律师对起草文风、精细比对和引注准确性的评价偏负面。有律师用 Harvey 查一份 350 页融资协议的定义术语，漏掉了专用比对工具查出的约 30 处错误（[r/uklaw](https://www.reddit.com/r/uklaw/comments/1s7o4v6/ai_will_take_your_job_as_an_associate_okay_great/)）。Macfarlanes、Skadden、Hogan Lovells 等律所同时买两家来压续约价，Freshfields 则绕开两家，直接与 Anthropic 签了覆盖 5,700 人的多年期协议。

ILTA 2026 年 9 月调查了 500 多家律所。Claude 和 CoCounsel 的采用率各 44%，Harvey 43%，700 人以上大所里 Harvey 达到 84%，Legora 16%，大所里 47%（[LawSites](https://www.lawnext.com/2026/09/which-ai-product-is-most-popular-among-law-firms-findings-of-iltas-tech-survey-may-surprise-you.html)）。这组产品级数字来自媒体对完整报告的报道，ILTA 官方执行摘要只确认了 94% 的律所在用或探索生成式 AI。

## 瓶颈落在不同的层

==red|Harness 层主要受计费方式、数据锁定和大所自建挤压，服务层主要受所有权、保险和单位经济约束。==准确性是每一层都绕不开的约束。

Harness 层第一个问题是按小时计费拖住了变现。小所和独立律师有 71% 到 75% 在用 AI，只有约三分之一收入增长，86% 的独立律师和 78% 的小所用了 AI 也没调价（[ABA](https://www.americanbar.org/groups/law_practice/resources/law-technology-today/2026/closing-the-ai-revenue-gap-at-solo-small-firms/)）。Clio 预计 2026 年律师每天可计费时间的占比会从 39% 升到 42%（[Clio](https://www.clio.com/about/press/2026-legal-trends-report/)），按小时计费短期打不破。转变的压力来自客户，71% 的客户偏好固定收费，英国和爱尔兰的固定收费已经占到 53% 的事项（[Legal Futures](https://www.legalfutures.co.uk/associate-news/inside-the-uk-ireland-legal-insights-report-2026-ai-integration-and-the-firms-pulling-ahead)）。

第二个问题是数据锁在记录系统里。Relativity、Everlaw 把 AI 内置进平台价格，Harvey 只能用 Vault 和 MCP 连接器补位，Everlaw 选择了与 Harvey 合作。第三个问题是大所自建，Kirkland 承诺投入 5 亿美元自建平台，Latham 自购 GPU。不过只有收入最高的这两家有这个能力，它们也仍在采购 Harvey、Legora。

服务层这边，所有权上大多数州执行 Rule 5.4，还有 4 个州限制与外州 ABS 合作。保险上，ISO 自 2026 年 1 月起提供生成式 AI 除外条款（[Insurance Business](https://www.insurancebusinessmag.com/us/news/professional-liability/why-your-clients-probably-arent-covered-for-ai-597354.aspx)），Crosby 那样的专项保单还是少数。单件经济至今只有公司口径。

准确性和核验成本省不掉。记录在案的 AI 编造引用的法院案例，到 2026 年 10 月 10 日已有 2,184 件（[AI Law Blog](https://www.ailawblog.ai/post/the-last-independent-number)），俄勒冈一案的制裁和费用达到 109,700 美元（[OPB](https://www.opb.org/article/2026/04/03/penalties-stack-up-as-ai-spreads-through-the-legal-system/)）。接入权威内容源以后，凭空捏造少了，引用真实判例却曲解要旨、标错页码成了头号风险。

## 中国的钱在企业和法院

按现行全国性法律，中国律所只能由律师合伙、律师个人或国家出资设立（[国务院公报](https://www.gov.cn/gongbao/content/2009/content_1205384.htm)），法律科技公司可以卖工具，不能代理案件。==red|美国有 Arizona ABS 和 MSO 两条资本通道，中国都没有。==上海 2026 年 5 月的征求意见稿允许人工智能专业技术人员等五类人员成为特别合伙人，但人数和份额都不超过 10%，并明文禁止通过出资、代持、协议控制等方式实际控制律所（[新浪财经](https://cj.sina.com.cn/articles/view/1733360754/6750fc7202001fowo)），更像大所吸纳技术人才的激励工具。被非律师实际控制、把大部分律师费转给推广公司的网推所，已经被多地吊销执业许可。

艾瑞把中国法律科技分成四个付费端，下面是 2025 年规模和 2030 年预计（[艾瑞白皮书](https://pdf.dfcfw.com/pdf/H3_AP202611261832065636_1.pdf)）。

- **企业端**从 38.7 亿元到 156.5 亿元。一半是对外纠纷处置，从 18.3 亿元到 83.1 亿元，另一半是合同、合规 SaaS 和电子签。
- **司法端**从 20.1 亿元到 52.6 亿元。华宇、通达海集中度最高，等保、密评和驻场构成门槛。
- **律所端**从 6.7 亿元到 26.6 亿元。按席位付费，决策分散，价格敏感。
- **个人端**从 1.1 亿元到 5.7 亿元。被通用大模型和免费公共法律服务分流。

## 中国玩家分三类

按卖什么分，中国玩家可以分成卖工具、卖结果、卖数据和入口三类，正好对应前面的三方两价。卖工具按席位或项目收费，收入有上限。卖结果按件或按回款收费，能分到省下的钱。卖数据和入口对应内容层。

卖工具的公司最多，买家分散在律所、企业、政府和法院。智合 AI 做律所，2026 年 8 月 A 轮融资数千万元，近百家律所整体采购，30 日和 90 日留存率分别是 58% 和 55%（[同花顺财经](https://stock.10jqka.com.cn/20260821/c679172856.shtml)）。幂律智能做企业法务，大企业项目占收入 90% 以上，客单价 80 万到 100 万元（[虎嗅](https://www.huxiu.com/article/4850995.html)）。阿里的通义法睿公开了按量价，合同审查 4 元一页，法规检索 0.3 元一次，给行业定了成本锚（[阿里云文档](https://help.aliyun.com/zh/model-studio/billing-for-tongyi-farui-1)）。律师个人普遍在用 DeepSeek、豆包，这些通用模型缺少可核验的法律数据库。

==red|卖结果的只有企业对外纠纷处置，却是增长最快的细分。==汉资累计处理 190 万件以上，涉及金额 600 亿元以上，覆盖 160 多家金融机构。

^[汉资更偏向于 workflow 的形式。]

共道是杭州城投与阿里的合资公司，收入和案件量都没有公开。

^[共道更 AI native，有法鼎大模型和 AI 数字调解员等功能。]

卖数据和入口的一类正在把法律数据接进通用大模型。华宇元典是唯一有审计数据的主体，2025 年营收 2,390.60 万元，亏损 1,289.17 万元，净资产为负，母公司增资 5,500 万元。它的法律数据 MCP 接口已经接入 Kimi 等 12 家平台，2026 年 9 月调用约 450 万次（[华宇软件公告](http://static.cninfo.com.cn/finalpage/2026-11-13/1225671947.PDF)）。北大法宝也把法律数据做成 MCP 接口接进了千问。律所端工具因此除了要和通用模型比效果，入口还可能被通用助手加法律数据接口拿走。

## 美国模式哪些能搬到中国

能不能搬，看两件事。第一件，要不要自己当律所，或者让投资人持有律所股份。中国律所只能由律师持有，所以 AI 原生律所和资本收购律所基本走不通。第二件，只卖技术时，客户为工具付钱还是为结果付钱。==red|为结果付钱的批量纠纷处置最可行，按席位卖给律所的工具天花板低。==

<figure class="insight-table">
  <table>
    <thead>
      <tr><th>美国模式</th><th>中国对应</th><th>可复制性</th><th>原因</th></tr>
    </thead>
    <tbody>
      <tr><td>按结果收费、不碰执业的工具（EvenUp）</td><td>金融机构批量纠纷处置</td><td><strong>中高</strong></td><td>按案件和回款付费，经持牌调解组织交付，是中国增长最快的细分</td></tr>
      <tr><td>企业法务 SaaS（Legora 企业法务线）</td><td>合同、合规 SaaS</td><td><strong>中</strong></td><td>央国企、上市公司在采购，预算真实，竞争激烈</td></tr>
      <tr><td>按席位卖给律所的工具（Harvey）</td><td>律所端 AI 助手</td><td><strong>中低</strong></td><td>律所端 2025 年仅 6.7 亿元，付费分散、价格敏感，能做但天花板低</td></tr>
      <tr><td>AI 原生律所（Crosby）</td><td>无</td><td><strong>低</strong></td><td>美国靠律师贵、律所能拿风投。中国律师供给过剩、价格在降，资本也没有合法通道</td></tr>
      <tr><td>MSO 资本化律所、平台收购律所（Lawhive）</td><td>无</td><td><strong>很低</strong></td><td>协议控制是执法重点，上海草案明文禁止，抽成式合作已有吊证先例</td></tr>
    </tbody>
  </table>
</figure>

## 最值得看的是批量纠纷处置

批量纠纷处置的结构像美国 MSO。持牌调解组织担责、收调解费，科技公司不碰持牌业务、收技术服务费，可以接受外部投资。2026 年 5 月 1 日《商事调解条例》施行后，这个分工被确立下来，持牌资源加科技运营能力成了核心竞争标准（艾瑞白皮书）。区别在于美国 MSO 背后是律所，这里背后是调解组织，不涉及律师执业。

<figure class="supply-chain-diagram">
  <div class="supply-chain-diagram-scroll">
    <svg
      aria-labelledby="legal-cn-flow-title legal-cn-flow-description"
      class="supply-chain-diagram-svg"
      role="img"
      viewBox="0 0 1120 440"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="legal-cn-flow-title">中国版 MSO 的钱怎么流</title>
      <desc id="legal-cn-flow-description">
        银行、消金等金融机构分别向持牌调解组织付调解费、向科技公司付技术服务费，科技公司用 AI 批量生成文书，推进调解和诉讼。
      </desc>
      <defs>
        <marker id="legal-cn-arrow" markerHeight="8" markerWidth="8" orient="auto-start-reverse" refX="8" refY="4" viewBox="0 0 8 8">
          <path class="supply-chain-arrow" d="M 0 0 L 8 4 L 0 8 z" />
        </marker>
      </defs>

      <text class="supply-chain-heading" x="40" y="50">中国版 MSO 的钱怎么流</text>
      <text class="supply-chain-subheading" x="40" y="78">持牌的一方担责，科技公司收技术费</text>

      <g class="supply-chain-node supply-chain-node-demand">
        <rect height="84" rx="14" width="300" x="40" y="180" />
        <text x="190" y="214">银行、消金等金融机构</text>
        <text class="supply-chain-node-small" x="190" y="240">委托方</text>
      </g>

      <g class="supply-chain-node">
        <rect height="84" rx="14" width="320" x="760" y="110" />
        <text x="920" y="144">持牌调解组织</text>
        <text class="supply-chain-node-small" x="920" y="170">收调解费，承担程序责任</text>
      </g>

      <g class="supply-chain-node supply-chain-node-bottleneck">
        <rect height="84" rx="14" width="320" x="760" y="280" />
        <text x="920" y="314">科技公司</text>
        <text class="supply-chain-node-small" x="920" y="340">汉资、共道</text>
      </g>

      <path class="supply-chain-flow" d="M 340 205 L 758 152" marker-end="url(#legal-cn-arrow)" />
      <text class="supply-chain-node-small" x="545" y="160">调解费</text>
      <path class="supply-chain-flow" d="M 340 240 L 758 312" marker-end="url(#legal-cn-arrow)" />
      <text class="supply-chain-node-small" x="530" y="306">技术服务费，按件、按节点或按回款</text>

      <path class="supply-chain-risk-flow" d="M 920 280 V 196" marker-end="url(#legal-cn-arrow)" />
      <text class="supply-chain-subheading" text-anchor="end" x="906" y="232">AI 批量生成文书</text>
      <text class="supply-chain-subheading" text-anchor="end" x="906" y="254">推进调解和诉讼</text>

      <text class="supply-chain-subheading" x="40" y="410">另有持牌组织付费给科技公司、科技公司总包两种结构</text>
    </svg>
  </div>
  <figcaption>
    《商事调解条例》施行后，持牌调解组织收调解费，科技公司收技术服务费。和美国 MSO 一样，担责的一方持牌，收技术费的一方可以接受外部投资
  </figcaption>
</figure>

它最先跑通的原因和美国 AI 原生律所一样。金融批量纠纷标准化程度高，单件差异小，越少讨价还价，能省的人工越多。它还天然带着结果标签，是否回款、追回多少都有记录，按知识捕获的标准，比律所端工具更容易转起数据飞轮。要留意的是，它沉淀的主要是大量标准化案件的处置经验，未必包含疑难案件和资深律师的处理轨迹。

<figure class="insight-table">
  <table>
    <thead>
      <tr><th>方向</th><th>2025 到 2030 年（亿元）</th><th>为什么值得看</th><th>主要风险</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>批量纠纷处置</strong>（持牌调解加科技）</td><td>18.3 → 83.1</td><td>按结果收费，2030 年规模最大、新增最多，艾瑞估计增速最快</td><td>调解行业因合规整顿收缩</td></tr>
      <tr><td><strong>企业法务对内提效</strong></td><td>20.4 → 73.4</td><td>预算真实</td><td>与电子签、OA、ERP 厂商的捆绑竞争</td></tr>
      <tr><td><strong>律所端 AI 助手</strong></td><td>6.7 → 26.6</td><td>能长出好公司，难长出 Harvey 体量的公司</td><td>入口被通用助手加法律数据接口拿走</td></tr>
      <tr><td><strong>个人端</strong></td><td>1.1 → 5.7</td><td>更适合作为获客入口</td><td>被通用大模型和免费公共服务分流</td></tr>
    </tbody>
  </table>
</figure>

<!-- 收尾段 A 版（含义改变） -->
律师在合同上改掉的一处红线，原本只是这一单交付的一部分，改完就归档进记录系统。放进飞轮以后，这处修改连同修改理由和最后谈成的结果，会成为下一单的起点。Harvey 的工作台和汉资处理过的 190 万件案子，比到最后都是同一件事，谁能把这些修改留下来，并且让下一单真的更快、更准。

<!-- 收尾段 B 版（悬而未决的代价）
这笔账还没算完。律师费、工具费和调解费各有人收，律师每天在系统里留下的纠正却没人记账。它们要么被某一家沉淀成下一单的知识，要么随着这一单结束散掉。Legal AI 这几层最后谁留得住钱，大概就看这笔没人记的账落在谁手里。
-->

## 关键来源

1. [艾瑞咨询《中国法律科技行业白皮书》](https://pdf.dfcfw.com/pdf/H3_AP202611261832065636_1.pdf)，中国市场规模与付费结构。
1. [华宇软件关于华宇元典的公告，2026-11-13](http://static.cninfo.com.cn/finalpage/2026-11-13/1225671947.PDF)，中国唯一经审计的 Legal AI 收入数据。
1. [Artificial Lawyer，The Crosby Story，2026-06-18](https://www.artificiallawyer.com/2026/06/18/the-crosby-story-with-co-founder-ryan-daniels/)，Crosby 的双实体结构与亏本单。
1. [OrcaRouter 关于 Astra for Law 6.2 的 Vals 评测](https://www.orcarouter.ai/blog/astra-for-law-6-2-legal-intelligence)，法律专用配置与通用模型的对比。
1. [Beri 关于 Harvey 毛利与转向开源权重模型的报道](https://www.beri.net/article/harvey-negative-gross-margin-open-weight-pivot-agentic-ai-seat-pricing-renewal)，媒体报道，非公司披露。
1. [Crosby 博客，How we do evals](https://crosby.ai/blog/how-we-do-evals-at-crosby)，30 份合同的受控试验，公司口径。
1. [Crosby 博客，AI agent insurance](https://crosby.ai/blog/ai-agent-insurance)，AI agent 责任险与审核比例。
1. [LawSites 关于 ILTA 2026 技术调查的报道](https://www.lawnext.com/2026/09/which-ai-product-is-most-popular-among-law-firms-findings-of-iltas-tech-survey-may-surprise-you.html)，律所 AI 产品采用率。
1. [Artificial Lawyer，Addleshaw Goddard 与 Fieldfisher 的选型，2026-11-09](https://www.artificiallawyer.com/2026/11/09/addleshaw-goddard-picks-harvey-fieldfisher-opts-for-legora/)，大所采购理由。
1. [Yale Law Journal，Private Equity's Law Firm Workaround](https://yalelawjournal.org/index.php/forum/private-equitys-law-firm-workaround-msos-rule-54-and-the-governance-gap)，MSO 与 Rule 5.4 的治理缺口。
1. [ABA，Closing the AI Revenue Gap at Solo and Small Firms](https://www.americanbar.org/groups/law_practice/resources/law-technology-today/2026/closing-the-ai-revenue-gap-at-solo-small-firms/)，小所用 AI 后的收入与定价。

*文中公司的工时、利润率和收入数字大多是公司口径或媒体报道，未经审计。本文不构成投资建议。*
