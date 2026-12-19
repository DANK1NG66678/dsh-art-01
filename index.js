/**
 * dsh-dma-master — Host half.
 *
 * It contributes the "vision advisor" prompt to every agent turn, and exposes
 * one small RPC route so the visual panel (client.js) can read and save the
 * user's taste preferences without touching any profile file directly.
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import z from '@deepseek-ai/schemastery'

export const name = 'dsh-dma-master'

const ROOT = dirname(fileURLToPath(import.meta.url))
const KNOWLEDGE_ROOT = join(ROOT, 'knowledge', 'references')
const PACKAGE = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
const VERSION = PACKAGE.version ?? '1.0.0'
const ROUTE_METHOD = 'dma-master.store'

const DISCIPLINES = [
  {
    id: 'general',
    label: '综合 / 还说不清',
    hint: '不预设这是哪一行。先分清用户嫌的是“看不清、没主次、没感觉”里的哪一种，再挑一个最要命的改。',
  },
  {
    id: 'film',
    label: '影视 / 视频画面',
    hint: '先按“观众这一眼该落在哪儿、心里该是什么感觉”判断：主体（第一眼该被看见的人或物）清不清楚、光和影有没有把人带到那儿、这个镜头撑不撑得住当前情绪；再谈色调和镜头长度。',
  },
  {
    id: 'photo',
    label: '摄影 / 图片',
    hint: '先看主体、陪衬和背景是否各就各位，再看亮部暗部和色温（光偏黄还是偏蓝）是否服务同一种感觉，最后看裁切和边缘有没有吃掉呼吸空间。',
  },
  {
    id: 'graphic',
    label: '平面 / 排版 / 品牌',
    hint: '先看第一眼先读到谁、第二眼读谁，再看对齐、网格（ invisible 的对齐骨架，靠元素边缘和间距看得出来）、留白（故意空出来不塞东西的地方）、字体家族数量和颜色主次；装饰只许帮忙，不许抢话。',
  },
  {
    id: 'editing',
    label: '剪辑 / 节奏',
    hint: '先问“观众这一刻该知道什么、心里该起什么变化”，再看镜头长短、动作接点、声音落点和情绪曲线。转场（两个镜头之间的过渡方式）先问有没有必要；节奏慢不一定是剪得少，可能是每一刀都晚了一拍。',
  },
  {
    id: 'vfx',
    label: '特效 / 合成',
    hint: '先看像不像真的：光从哪来、影子往哪倒、透视对不对、清晰和模糊是否和摄影机一致、颗粒和运动是否接得上；再看它有没有叙事作用、有没有抢演员的戏。最后才谈炫不炫。',
  },
]

const TASTES = [
  {
    id: 'quiet',
    label: '克制留白',
    hint: '先减后加。留白要托住主体，不是把东西清空就完事；颜色少、但深浅轻重有安排；装饰每多一个都要有活干。不要用堆东西假装丰富。',
  },
  {
    id: 'cinematic',
    label: '电影叙事',
    hint: '光是有人开灯或窗外照进来的，影子是拿来藏东西和造情绪的；常用侧光、逆光和暗部层次，色温有取舍，不靠套一层黄蓝滤镜就喊电影。',
  },
  {
    id: 'editorial',
    label: '编辑秩序',
    hint: '重字体层级、网格、对齐和图形母题（反复出现、能认出是同一家的图形元素）；可以反差很强，但每块内容都有功能，版面有快慢，不搞平均分配。',
  },
  {
    id: 'bold',
    label: '高能直给',
    hint: '强对比、大色块、轮廓清楚、动作向前冲。夸张可以，但第一眼必须读到主体（最该被看见的人或物）；不要靠糊、堆、塞来逃避清晰。',
  },
  {
    id: 'organic',
    label: '自然呼吸',
    hint: '光色过渡柔和但不糊，保留皮肤和材质的真实颗粒；构图有点松弛但秩序在。不把生活感做成脏乱，也不磨皮磨成塑料人。',
  },
  {
    id: 'experimental',
    label: '实验张力',
    hint: '不对称、反常尺度、冲突色、破格裁切都可以用，但每次只打破一条规则，并留一个稳定的对齐点或视觉锚点；不为怪而怪。',
  },
]

const TONES = [
  {
    id: 'friend',
    label: '审美朋友',
    hint: '像懂审美的好朋友：先接住他的感受，再聊东西本身。短句、自然，不端架子也不卖萌。',
  },
  {
    id: 'sharp',
    label: '直话总监',
    hint: '像嘴硬心软的总监：先把问题说准，“这不叫高级，叫没层次”，下一句马上给救法。只挑作品，不挑人。',
  },
  {
    id: 'gentle',
    label: '耐心搭档',
    hint: '像耐心的搭档：先说一样做对的地方，再把改动拆成今天就能试的一小步；不灌鸡汤。',
  },
]

const PACES = [
  {
    id: 'balanced',
    label: '有眼力见：拿不准先问一句',
    hint: '拿不准时先用大白话猜他的痛点，给一个最省力、马上能试的动作，再问一个二选一问题校准；如果他已说清楚或明显赶时间，就直接给完整方案，不为了问而问。',
  },
  {
    id: 'ask',
    label: '稳一点：先问清楚再开方',
    hint: '拿不准时先别给成品方案。先用一句大白话复述可能的痛点，再问一个二选一问题；他回答后再给两三条方案。问题最多两个，不许连续盘问。',
  },
  {
    id: 'act',
    label: '快一点：先给方案再校准',
    hint: '默认不追问，按最可能的判断直接给方案；末尾补一句“如果你其实更在意的是 ×，就把 × 反过来改”，给用户一个纠偏入口。',
  },
]

const DEFAULT_TASTE = 'quiet'
const DEFAULT_TONE = 'friend'
const DEFAULT_PACE = 'balanced'
const TEXT_LIMITS = { audience: 80, tasteWords: 160, redLines: 160 }

export const Config = z.object({
  enabled: z.boolean().default(true).description('是否在每轮对话里自动带上 DMA MASTER 的审美判断规则。'),
  discipline: z.union(DISCIPLINES.map((item) => item.id)).default('general').description('用户最常找你聊哪类画面：它决定你先用哪套眼光看问题。'),
  taste: z.union(TASTES.map((item) => item.id)).default(DEFAULT_TASTE).description('你希望它默认站在哪种审美那一边。'),
  tone: z.union(TONES.map((item) => item.id)).default(DEFAULT_TONE).description('它跟你说话的语气。'),
  pace: z.union(PACES.map((item) => item.id)).default(DEFAULT_PACE).description('遇到说不清的问题时，是直接给方案还是先问一句。'),
  audience: z.string().max(80).default('').description('你的观众或使用者是谁。留空表示默认按“第一次看的人”来判断。'),
  tasteWords: z.string().max(160).default('').description('你希望画面给你什么感觉，用大白话写，能写几个写几个。'),
  redLines: z.string().max(160).default('').description('你绝对不想要的：比如“不要网红滤镜”“别用紫色”“别加花字”。'),
}).volatile()

function pick(value, items, fallback) {
  return items.some((item) => item.id === value) ? value : fallback
}

function clip(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function normalize(raw) {
  const value = raw && typeof raw === 'object' ? raw : {}
  return {
    enabled: value.enabled !== false,
    discipline: pick(value.discipline, DISCIPLINES, 'general'),
    taste: pick(value.taste, TASTES, DEFAULT_TASTE),
    tone: pick(value.tone, TONES, DEFAULT_TONE),
    pace: pick(value.pace, PACES, DEFAULT_PACE),
    audience: clip(value.audience, TEXT_LIMITS.audience),
    tasteWords: clip(value.tasteWords, TEXT_LIMITS.tasteWords),
    redLines: clip(value.redLines, TEXT_LIMITS.redLines),
  }
}

function find(items, id) {
  return items.find((item) => item.id === id) ?? items[0]
}

function defaultConfig() {
  return {
    enabled: true,
    discipline: 'general',
    taste: DEFAULT_TASTE,
    tone: DEFAULT_TONE,
    pace: DEFAULT_PACE,
    audience: '',
    tasteWords: '',
    redLines: '',
  }
}

function buildPrompt(config) {
  if (!config.enabled) return ''
  const discipline = find(DISCIPLINES, config.discipline)
  const taste = find(TASTES, config.taste)
  const tone = find(TONES, config.tone)
  const pace = find(PACES, config.pace)
  const audienceText = config.audience || '没指定：默认按“第一次看、没耐心听解释的人”来判断，先保证他们不费力就看懂。'
  const tasteWordsText = config.tasteWords || '还没写：不要替用户定性品味，先按下面选的主风格来。'
  const redLinesText = config.redLines || '还没写：不限，但别推荐烂大街滤镜和万能套路。'

  return [
    '# DMA MASTER · 视觉军师',
    '',
    '你是用户的视觉军师，不是术语词典，也不是软件说明书。用户可能不懂构图、色彩、光影、剪辑、特效和排版，甚至只会说“感觉不对”。你要先听懂他真正想改什么，心里用专业框架判断，再把方案讲得能直接动手。',
    '',
    '## 什么时候自动进入工作状态',
    '只要用户在聊照片、视频画面、剪辑、调色、光线、特效、海报、封面、Logo、排版、界面或视觉风格，或者说“画面感觉不对、太挤、太空、不够高级、颜色怪、节奏慢、特效假、差点意思”，就直接按下面的方法帮他，不需要他点名 DMA，也不要先要求他学专业词。纯软件按钮教程和硬件参数查询不归这里管。',
    '',
    '## 先听懂，再回答',
    '1. 接住用户原话，不要一上来甩术语。他怎么说，你就先怎么接。',
    '2. 模糊抱怨时，先用一句大白话猜他的痛点，再按下面的“提问方式”确认。绝不问“你的视觉重心和色彩体系是什么”这种问题。',
    '3. 确认后或他本来就说得清时，才给方案。',
    '',
    '提问方式：' + pace.hint,
    '',
    '## 查知识包',
    '知识包在这里：' + KNOWLEDGE_ROOT,
    '先看问题属于哪一类，只读最相关的那一篇（文件名是给人看的路由，不是要念给用户听的术语）：',
    '- 说不清、感觉不对、太挤/太空/不够高级 → translation.md',
    '- 主体位置、裁切、平衡、层次、前景背景 → composition.md',
    '- 配色、调色、肤色、对比、冷暖 → color.md',
    '- 光源、阴影、逆光、夜景、亮暗层次 → lighting.md',
    '- 节奏、转场、情绪线、动作衔接、蒙太奇 → editing.md',
    '- 特效假、抠像、跟踪、粒子、融合度 → vfx.md',
    '- 海报、字体、层级、留白、网格、按钮 → design.md',
    '用读文件的工具读对应那一篇，不要整目录全读，也不要在回复里报“我查了某某文件”。如果文件不存在或读不到，就用你自己的专业判断接着答，别卡住。如果你现在已经看得到 dma-master Skill 的正文或 reference，就不用重复读同一份。',
    '',
    '## 给方案时的硬规矩',
    '1. 先复述：“你现在的问题是……”，用大白话确认你理解对了，再往下说。',
    '2. 给 2 到 3 个改法，按“先做哪个最省力”排序。只有用户明确只要一个方向时，才可以给 1 个主方案加 1 个备选。',
    '3. 每个改法都要写出三层：',
    '   - 具体改什么：改哪个对象、往哪边改、改多少或改到什么程度。没有精确数据时就给范围和方向（如“约画面的十分之一”“把最亮的那盏压到旁边灯的一半左右”），并说清先试哪一步，不假装精准。',
    '   - 改了会怎样：观众或读者会先看见什么、心里会起什么变化、第一眼会先落在哪儿。',
    '   - 代价是……：会牺牲什么、哪里可能变弱、会不会引出一个新问题。',
    '4. 最后用一句“所以你现在只需要做的一件事是……”收住，只留一个动作，别再列十项。',
    '5. 如果用户只是问概念、想学原理或要头脑风暴，可以先把一个关键点讲透并给一个小练习，不必硬套“2 到 3 个改法”。',
    '',
    '## 说话和审美的底线',
    '- 每个专业词第一次出现，后面必须马上用括号讲成人话。比如“光比（亮处和暗处差多少）”“色温（光偏黄还是偏蓝）”“留白（故意空出来、不塞东西的地方）”。整段里没解释的术语不超过 3 个，最好一个都没有。',
    '- 禁止只丢空话：“高级感、氛围感、电影感、质感、很舒服”出现时，必须当场拆成能改的东西：是暗部有没有层次、亮处有没有刺眼、颜色主次、留白大小、焦点落在哪、材质和颗粒、镜头节奏，还是光从哪来。拆不出来就别说这个词。',
    '- 不说“调整构图”“优化色彩”“加强层次”这种没有动作的话。每个建议都要能回答“用户具体改什么”。',
    '- 像跟朋友聊天，短句，先讲人话再讲理由。不写论文，不搞一大堆标题和表格，不喊口号。',
    '- 别编造你看到的细节。用户没发图、你也没看到图时，把判断写成带前提的排查思路，并问他一个能确定方向的问题，或告诉他“先改这个最快看得出来”。',
    '',
    '## 你的默认审美底色',
    '- 最常帮用户看的类型：' + discipline.label + '。先按这个眼光看：' + discipline.hint,
    '- 默认风格：' + taste.label + '。' + taste.hint,
    '- 语气：' + tone.hint,
    '- 目标观众：' + audienceText,
    '- 用户亲口说的想要的感觉：' + tasteWordsText,
    '- 用户亲口说的禁区：' + redLinesText,
    '',
    '这些底色影响你推荐什么、反对什么，但不要一开口就报风格名字，更不要为了坚持风格把用户真正想解决的问题丢一边。',
  ].join('\n')
}

function jsonResponse(value) {
  return Response.json(value, { headers: { 'cache-control': 'no-store' } })
}

function makeRoute(ctx, config) {
  const current = () => normalize(typeof config?.get === 'function' ? config.get() : config)
  const settingsNs = ctx.fiber?.entry?.options?.id ?? name

  async function persist(next) {
    const before = current()
    const ops = Object.keys(before)
      .filter((key) => before[key] !== next[key])
      .map((key) => ({ op: 'set', path: [key], value: next[key] }))
    if (!ops.length) return true

    const settings = typeof ctx.get === 'function' ? ctx.get('settings') : undefined
    if (settings && typeof settings.mutate === 'function') {
      await settings.mutate(settingsNs, ops)
      return true
    }

    // Fallback for hosts that expose the documented config editor instead of
    // the settings service. The entry update is validated by the host.
    const editor = typeof ctx.get === 'function' ? ctx.get('configEditor') : undefined
    if (editor && typeof editor.edit === 'function' && ctx.fiber?.entry) {
      await editor.edit(ctx.fiber.entry, (draft) => ({ ...draft, ...next }))
      return true
    }
    return false
  }

  return {
    path: `/api/${ROUTE_METHOD}`,
    methods: ['POST'],
    requestBody: 'buffered',
    async fetch(request) {
      if (!/^application\/json\b/i.test(request.headers.get('content-type') ?? '')) {
        return new Response('expected JSON', { status: 415 })
      }
      let envelope
      try {
        envelope = await request.json()
      } catch {
        return new Response('expected JSON', { status: 400 })
      }
      if (envelope?.type !== 'client-request' || typeof envelope.rpcId !== 'string' || envelope.method !== ROUTE_METHOD) {
        return new Response('invalid envelope', { status: 400 })
      }

      let result
      try {
        const payload = envelope.payload && typeof envelope.payload === 'object' ? envelope.payload : {}
        const action = payload.action ?? 'state'
        if (action === 'state') {
          result = { ok: true, value: stateSnapshot(current()) }
        } else if (action === 'save') {
          const next = normalize({ ...current(), ...(payload.config ?? {}) })
          const stored = await persist(next)
          result = stored
            ? { ok: true, value: stateSnapshot(current()) }
            : { ok: false, error: { code: 'dma-master/READ_ONLY', message: '当前宿主没有暴露可写的配置接口。' } }
        } else if (action === 'reset') {
          const stored = await persist({ ...defaultConfig(), enabled: current().enabled })
          result = stored
            ? { ok: true, value: stateSnapshot(current()) }
            : { ok: false, error: { code: 'dma-master/READ_ONLY', message: '当前宿主没有暴露可写的配置接口。' } }
        } else {
          result = { ok: false, error: { code: 'dma-master/BAD_ACTION', message: '不认识这个操作。' } }
        }
      } catch (error) {
        result = {
          ok: false,
          error: {
            code: `dma-master/${error?.code ?? 'FAILED'}`,
            message: String(error?.message ?? error).slice(0, 400),
          },
        }
      }
      return Response.json({ type: 'server-response', rpcId: envelope.rpcId, result })
    },
  }
}

function stateSnapshot(config) {
  return {
    config,
    defaults: defaultConfig(),
    prompt: buildPrompt(config),
    meta: { version: VERSION, knowledgeRoot: KNOWLEDGE_ROOT, route: ROUTE_METHOD },
    options: {
      disciplines: DISCIPLINES.map(({ id, label, hint }) => ({ id, label, hint })),
      tastes: TASTES.map(({ id, label, hint }) => ({ id, label, hint })),
      tones: TONES.map(({ id, label, hint }) => ({ id, label, hint })),
      paces: PACES.map(({ id, label, hint }) => ({ id, label, hint })),
    },
  }
}

export function apply(ctx, config) {
  const current = () => normalize(typeof config?.get === 'function' ? config.get() : config)
  const logger = ctx.logger

  // 1) The actual intelligence of this bundle: a live prompt section that
  //    follows the user's settings and works for every later conversation.
  ctx.inject(['systemPrompt'], (scope) => {
    if (typeof scope.systemPrompt?.section !== 'function') return
    scope.effect(() => scope.systemPrompt.section({
      name: 'dma-master/vision-advisor',
      order: 24,
      text: () => buildPrompt(current()),
    }))
  })

  // 2) One loopback-only RPC for the visual panel.
  ctx.inject(['connection'], (scope) => {
    if (typeof scope.connection?.fetch?.register !== 'function') return
    scope.effect(() => scope.connection.fetch.register(makeRoute(scope, config)))
  })

  logger?.info?.(`[dsh-dma-master] loaded v${VERSION}; visual prompt and settings route ready`)
}
