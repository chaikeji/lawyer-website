import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import AbilityMigration from "./AbilityMigration";
import VideoBackground from "./VideoBackground";
import "./styles.css";

const BAD_OUTCOMES = [
  {
    tag: "诉讼时效",
    title: "超过诉讼时效，法院不再保护你的胜诉请求。",
    cause: "你一直在等对方主动还钱，却没有留下有效催收记录。最后一次还款承诺已经过去三年。",
    judgment:
      "本院认为，原告提交的证据不足以证明诉讼时效期间存在中断、中止情形。被告提出诉讼时效抗辩成立，对原告要求被告偿还借款本金及利息的诉讼请求，本院不予支持。",
    result: "大概率要不回来了。不是因为你没有道理，而是因为程序窗口已经关上。",
  },
  {
    tag: "主体信息",
    title: "人找到了，但被告身份写错，案子被退回。",
    cause: "你只有微信昵称、转账截图和一个手机号，没有对方身份证号、住址或企业主体信息。",
    judgment:
      "经审查，起诉状所列被告身份信息不明确，无法确认明确的被告。原告应补正被告身份信息，逾期未补正的，本院将依法处理。",
    result: "时间被拖长，财产线索继续流失。你不是输在事实，而是卡在入口。",
  },
  {
    tag: "证据链",
    title: "聊天记录很多，但证明不了那笔钱是借款。",
    cause: "你有转账记录，却没有合同、欠条，也没有能指向借贷合意的完整聊天上下文。",
    judgment:
      "原告虽提交转账凭证，但未能充分证明双方之间存在民间借贷法律关系。被告抗辩相关款项为合作往来，本院对原告主张不予采信。",
    result: "钱确实转出去了，但法庭要看的不是情绪确定，而是证据闭环。",
  },
  {
    tag: "执行财产",
    title: "赢了判决，却发现对方名下没有可执行财产。",
    cause: "你没有在关键时间申请保全，对方在诉讼前后完成了账户转移和车辆过户。",
    judgment:
      "执行过程中，未发现被执行人名下有银行存款、不动产、车辆、证券等可供执行财产。本案依法终结本次执行程序。",
    result: "判决书成了纸面胜利。真正的战场，其实在开庭之前。",
  },
];

const GOOD_OUTCOMES = [
  "证据链被补齐，借款事实有了清晰表达。",
  "对方身份信息被锁定，起诉入口不再卡住。",
  "诉讼时效风险被提前排查，关键催收记录被固定。",
  "财产线索被提前整理，必要时可以评估保全策略。",
];

const navItems = [
  { label: "正在经历", target: "stage-1" },
  { label: "柴律解法", target: "stage-2" },
  { label: "关于柴律", target: "stage-ability" },
  { label: "联系柴律", target: "stage-7" },
];

function useInView(options = {}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px", ...options },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [options]);

  return [ref, visible];
}

function FadeIn({ as: Component = "div", className = "", children, options }) {
  const observerOptions = useMemo(() => options ?? {}, [options]);
  const [ref, visible] = useInView(observerOptions);

  return (
    <Component ref={ref} className={`fade-in ${visible ? "is-visible" : ""} ${className}`}>
      {children}
    </Component>
  );
}

function AnimatedParagraph({ as: Component = "p", className = "", text }) {
  const [ref, visible] = useInView({ threshold: 0.25 });
  let characterIndex = 0;

  return (
    <Component
      ref={ref}
      className={`animated-paragraph ${visible ? "is-visible" : ""} ${className}`}
    >
      {Array.from(text).map((character, index) => {
        if (character === "\n") return <br key={`break-${index}`} />;

        const delayIndex = characterIndex;
        characterIndex += 1;

        return (
          <span
            className="animated-character"
            style={{ "--character-index": delayIndex }}
            key={`${index}-${character}`}
          >
            {character}
          </span>
        );
      })}
    </Component>
  );
}

function Navigation({ mode, onRoute }) {
  const [activeTarget, setActiveTarget] = useState("stage-1");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopHighlight, setDesktopHighlight] = useState({ left: 0, width: 0 });
  const [mobileHighlight, setMobileHighlight] = useState({ top: 0, height: 0 });
  const desktopMenuRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const desktopItemRefs = useRef({});
  const mobileItemRefs = useRef({});

  useEffect(() => {
    if (mode !== "help") {
      setActiveTarget("stage-1");
      return undefined;
    }

    const activeMap = {
      "stage-2": "stage-2",
      "stage-3": "stage-2",
      "stage-ability": "stage-ability",
      "stage-4": "stage-ability",
      "stage-5": "stage-ability",
      "stage-6": "stage-ability",
      "stage-7": "stage-7",
    };
    const targets = Object.keys(activeMap)
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visibleEntry) setActiveTarget(activeMap[visibleEntry.target.id]);
      },
      { threshold: 0.5 },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [mode]);

  useEffect(() => {
    const updateHighlight = () => {
      const desktopItem = desktopItemRefs.current[activeTarget];
      const desktopMenu = desktopMenuRef.current;
      if (desktopItem && desktopMenu) {
        const itemRect = desktopItem.getBoundingClientRect();
        const menuRect = desktopMenu.getBoundingClientRect();
        setDesktopHighlight({
          left: itemRect.left - menuRect.left,
          width: itemRect.width,
        });
      }

      const mobileItem = mobileItemRefs.current[activeTarget];
      const mobileMenu = mobileMenuRef.current;
      if (mobileItem && mobileMenu) {
        const itemRect = mobileItem.getBoundingClientRect();
        const menuRect = mobileMenu.getBoundingClientRect();
        setMobileHighlight({
          top: itemRect.top - menuRect.top,
          height: itemRect.height,
        });
      }
    };

    const frame = requestAnimationFrame(updateHighlight);
    window.addEventListener("resize", updateHighlight);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateHighlight);
    };
  }, [activeTarget, mobileOpen]);

  const scrollToStage = (target) => {
    setActiveTarget(target);
    setMobileOpen(false);
    const shouldJumpDirectly = target === "stage-ability" || target === "stage-7";
    const scrollBehavior = shouldJumpDirectly ? "auto" : "smooth";
    const scrollToTarget = () =>
      document.getElementById(target)?.scrollIntoView({ behavior: scrollBehavior });

    if (target === "stage-1") {
      onRoute("home");
      return;
    }

    if (mode !== "help") {
      if (shouldJumpDirectly) {
        window.__pendingDirectStageTarget = target;
        onRoute("help");
        return;
      }

      onRoute("help");
      setTimeout(scrollToTarget, shouldJumpDirectly ? 0 : 80);
      return;
    }

    scrollToTarget();
  };

  return (
    <header className="site-header fixed left-0 top-0 z-50 w-full">
      <div className="navigation-align-shell">
        <nav className="floating-navigation">
        <div className="desktop-navigation-row">
          <button
            className="mountain-logo"
            aria-label="回到页面顶部"
            onClick={() => scrollToStage("stage-1")}
          >
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <polygon points="16,2 8,15.86 24,15.86" />
              <polygon points="8,15.86 0,29.72 16,29.72" />
              <polygon points="24,15.86 16,29.72 32,29.72" />
            </svg>
          </button>
          <div ref={desktopMenuRef} className="desktop-nav-menu">
            <span
              className="nav-highlight"
              style={{
                left: `${desktopHighlight.left}px`,
                width: `${desktopHighlight.width}px`,
              }}
              aria-hidden="true"
            />
            {navItems.map((item) => (
              <button
                key={item.target}
                ref={(node) => {
                  desktopItemRefs.current[item.target] = node;
                }}
                className={`law-cursor floating-nav-item ${
                  activeTarget === item.target ? "is-active" : ""
                }`}
                onClick={() => scrollToStage(item.target)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <button
          className={`mobile-menu-toggle ${mobileOpen ? "is-open" : ""}`}
          aria-label={mobileOpen ? "关闭导航菜单" : "打开导航菜单"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <div
          ref={mobileMenuRef}
          className={`mobile-nav-menu ${mobileOpen ? "is-open" : ""}`}
        >
          <span
            className="mobile-nav-highlight"
            style={{
              top: `${mobileHighlight.top}px`,
              height: `${mobileHighlight.height}px`,
            }}
            aria-hidden="true"
          />
          {navItems.map((item) => (
            <button
              key={item.target}
              ref={(node) => {
                mobileItemRefs.current[item.target] = node;
              }}
              className={`law-cursor mobile-nav-item ${
                activeTarget === item.target ? "is-active" : ""
              }`}
              onClick={() => scrollToStage(item.target)}
            >
              {item.label}
            </button>
          ))}
        </div>
        </nav>
      </div>
    </header>
  );
}

function StageShell({ id, className = "", children }) {
  return (
    <section id={id} className={`story-stage relative scroll-mt-20 ${className}`}>
      <div className="story-stage-inner relative z-10 mx-auto max-w-reading px-8">{children}</div>
    </section>
  );
}

function Stage1Hero({ onRoute }) {
  return (
    <StageShell id="stage-1" className="hero-stage min-h-screen overflow-hidden bg-ink">
      <VideoBackground />
      <FadeIn className="hero-content relative z-20 flex min-h-screen max-w-4xl flex-col justify-end pb-16 pt-28">
        <p className="hero-kicker">债务纠纷 · 路径体验</p>
        <div className="mt-5 w-full max-w-reading space-y-3 text-left font-serif">
          <h1 className="text-[clamp(52px,6.4vw,82px)] font-normal leading-[1.06] text-white">
            他说会还的。
          </h1>
          <p className="text-[clamp(38px,4.7vw,60px)] leading-[1.12] text-white/70">他说下个月。</p>
          <p className="text-[clamp(29px,3.6vw,44px)] leading-[1.16] text-white/40">他已经不接我电话了。</p>
        </div>
        <p className="mt-9 max-w-2xl text-sm leading-8 text-white/55">
          你正在经历什么，我知道。但下一步，你可以自己试，也可以让我带你走一遍。
        </p>
        <div className="hero-actions mt-7 flex flex-wrap gap-4">
          <button
            className="law-cursor glass-btn glass-btn-secondary"
            onClick={() => onRoute("self")}
          >
            尝试自己解决
          </button>
          <div className="glass-btn-wrap">
            <span className="glow-ring" aria-hidden="true" />
            <button
              className="law-cursor glass-btn glass-btn-primary"
              onClick={() => onRoute("help")}
            >
              找柴律帮助
            </button>
          </div>
        </div>
      </FadeIn>
    </StageShell>
  );
}

function SelfResolvePage({ onRoute }) {
  const [outcome, setOutcome] = useState(() => BAD_OUTCOMES[Math.floor(Math.random() * BAD_OUTCOMES.length)]);
  const [mobileVerdictOpen, setMobileVerdictOpen] = useState(true);

  const reroll = () => {
    const alternatives = BAD_OUTCOMES.filter((item) => item.title !== outcome.title);
    setOutcome(alternatives[Math.floor(Math.random() * alternatives.length)]);
    setMobileVerdictOpen(true);
  };

  const verdictDocument = (
    <>
      <div className="verdict-heading">
        <h2>民事判决书</h2>
        <p>（2026）示范民初字第 0622 号</p>
      </div>
      <div className="verdict-body">
        <p className="verdict-case-title">{outcome.title}</p>
        <p>
          <strong>事由：</strong>
          {outcome.cause}
        </p>
        <p>
          <strong>本院认为：</strong>
          {outcome.judgment}
        </p>
        <p>
          <strong>裁判结果：</strong>
          {outcome.result}
        </p>
      </div>
      <div className="verdict-signature">
        <p>审判员：法某某</p>
        <p>二〇二六年六月二十二日</p>
        <svg className="court-seal" viewBox="0 0 120 120" aria-label="模拟人民法院印章">
          <defs>
            <path
              id="seal-text-path"
              d="M 20,62 A 40,40 0 0,1 100,62"
            />
            <filter id="seal-ink-texture" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.9"
                numOctaves="2"
                seed="8"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="0.7"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
          <g filter="url(#seal-ink-texture)">
            <circle cx="60" cy="60" r="52" />
            <circle cx="60" cy="60" r="44" />
            <text>
              <textPath href="#seal-text-path" startOffset="50%" textAnchor="middle">
                模拟人民法院
              </textPath>
            </text>
            <polygon points="60,30 67,50 88,51 72,64 77,85 60,73 43,85 48,64 32,51 53,50" />
            <text x="60" y="97" textAnchor="middle" className="seal-bottom-text">
              印
            </text>
          </g>
        </svg>
      </div>
      <p className="verdict-disclaimer">本页面文书仅用于交互体验，不构成法律意见。</p>
    </>
  );

  const renderActionButtons = () => (
    <div className="hero-actions self-result-actions mt-10 flex flex-wrap gap-4">
      <div className="glass-btn-wrap">
        <span className="glow-ring" aria-hidden="true" />
        <button
          className="law-cursor glass-btn glass-btn-primary"
          onClick={() => onRoute("help")}
        >
          让柴律重新梳理
        </button>
      </div>
      <button
        className="law-cursor glass-btn glass-btn-secondary"
        onClick={reroll}
      >
        看一个其他结果
      </button>
    </div>
  );

  return (
    <main className="self-resolve-page min-h-screen bg-ink">
      <StageShell id="self-result" className="min-h-screen py-24">
        <FadeIn className="grid min-h-[calc(100vh-10rem)] grid-cols-[38%_54%] items-center justify-between gap-12">
          <div>
            <p className="text-sm leading-8 text-gold">模拟结果库 / {outcome.tag}</p>
            <h1 className="mt-6 font-serif text-[clamp(42px,5vw,68px)] font-normal leading-[1.25] text-white">
              你决定先自己试试。
            </h1>
            <p className="mt-10 text-[17px] font-light leading-[2] text-muted">
              这不是恐吓。它只是把很多债务纠纷里最常见的坏结果，提前放到你面前。
              <br />
              真正的问题不是“要不要起诉”，而是“你有没有在正确时间做正确动作”。
            </p>
            {renderActionButtons()}
          </div>
          <article className="verdict-paper">
            {verdictDocument}
          </article>
        </FadeIn>
      </StageShell>
      {mobileVerdictOpen && (
        <div className="mobile-verdict-overlay" role="dialog" aria-modal="true">
          <button
            className="mobile-verdict-backdrop"
            aria-label="关闭判决书弹窗"
            onClick={() => setMobileVerdictOpen(false)}
          />
          <div className="mobile-verdict-dialog">
            <article className="verdict-paper mobile-verdict-paper">
              {verdictDocument}
            </article>
            <div className="mobile-verdict-actions">
              {renderActionButtons()}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function Stage2Chaos() {
  const [ref, visible] = useInView({ threshold: 0.36 });
  const fragments = [
    { text: "要不要起诉？", className: "left-[4%] top-[18%] text-3xl opacity-50" },
    { text: "打官司要多久？", className: "right-[8%] top-[24%] text-xl opacity-40" },
    { text: "律师费贵不贵？", className: "left-[18%] top-[48%] text-2xl opacity-45" },
    { text: "万一输了怎么办？", className: "right-[19%] top-[52%] text-[28px] opacity-40" },
    { text: "我什么都没准备……", className: "left-[42%] bottom-[20%] text-lg opacity-30" },
    { text: "他是不是早就转移财产了？", className: "right-[2%] bottom-[30%] text-base opacity-35" },
  ];
  const narrationSteps = [
    {
      title: "认清现状",
      text: "每一个找到我的客户，最开始都是这个状态",
    },
    {
      title: "正视混乱",
      text: "信息混乱，选项模糊，不知道下一步该迈哪只脚",
    },
    {
      title: "卸下负担",
      text: "这不丢人。法律不是你的专业，它是你的困境",
    },
    {
      title: "开始梳理",
      text: "我的工作第一步，是帮你把混乱变成清晰",
    },
  ];

  return (
    <StageShell id="stage-2" className="min-h-screen bg-gradient-to-b from-ink to-graphite">
      <div ref={ref} className="relative min-h-screen py-32">
        <div aria-hidden="true" className="chaos-atmosphere absolute inset-0 min-h-screen overflow-hidden">
          <div className={`chaos-loop ${visible ? "is-moving" : ""}`}>
            {[0, 1].map((copy) => (
              <div className={`chaos-layer chaos-layer-${copy + 1}`} key={copy}>
                {fragments.map((item) => (
                  <span
                    key={`${copy}-${item.text}`}
                    className={`chaos-fragment absolute max-w-[280px] font-serif text-white ${item.className} ${
                      visible ? "chaos-clear" : ""
                    }`}
                  >
                    {item.text}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 mt-24">
          <div className="narration-service-list mx-auto max-w-[750px] pb-8">
            {narrationSteps.map((step, index) => (
              <div
                className={`narration-service-item ${
                  visible ? "is-visible" : ""
                }`}
                style={{ "--narration-index": index }}
                key={step.title}
              >
                <span className="narration-service-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="narration-service-copy">
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </StageShell>
  );
}

function Stage3Clarity() {
  const stageRef = useRef(null);
  const documentRef = useRef(null);
  const advanceTimer = useRef(null);
  const [answers, setAnswers] = useState({
    contract: "",
    identity: "",
    limitation: "",
    asset: "",
  });
  const [cardOrder, setCardOrder] = useState([3, 0, 1, 2]);
  const [stageVisible, setStageVisible] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [recyclingQuestion, setRecyclingQuestion] = useState(null);
  const [generated, setGenerated] = useState(false);
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const answeredCount = Object.values(answers).filter(Boolean).length;
  const canGenerate = answeredCount === 4;

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setStageVisible(entry.isIntersecting),
      { threshold: 0.3 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(
    () => () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
    },
    [],
  );

  const updateAnswer = (questionIndex, key, value) => {
    const activeQuestionIndex = cardOrder[1];
    if (
      transitioning ||
      questionIndex !== activeQuestionIndex ||
      answers[key]
    ) {
      return;
    }

    setAnswers((current) => ({ ...current, [key]: value }));
    setGenerated(false);
    setSent(false);

    if (answeredCount + 1 < 4) {
      setTransitioning(true);
      setRecyclingQuestion(cardOrder[0]);
      setCardOrder((current) => [...current.slice(1), current[0]]);
      advanceTimer.current = setTimeout(() => {
        setRecyclingQuestion(null);
        setTransitioning(false);
      }, 520);
    }
  };

  const generateBrief = () => {
    setGenerated(true);

    if (window.matchMedia("(max-width: 1023px)").matches) {
      window.setTimeout(() => {
        documentRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 80);
    }
  };

  const questions = [
    { key: "contract", number: "1", title: "有没有合同/欠条？", options: ["有", "没有", "不确定"] },
    { key: "identity", number: "2", title: "对方身份信息有没有？", options: ["完整", "只有部分", "没有"] },
    { key: "limitation", number: "3", title: "有没有过诉讼时效？", options: ["没过", "可能过了", "不知道"] },
    { key: "asset", number: "4", title: "他有没有可执行的财产？", options: ["有线索", "没有线索", "不确定"] },
  ];

  return (
    <section
      ref={stageRef}
      id="stage-3"
      className={`story-stage clarity-stage relative scroll-mt-20 bg-graphite py-36 ${
        stageVisible ? "is-visible" : ""
      }`}
    >
      <div className="story-stage-inner relative z-10 mx-auto max-w-reading px-8">
        <FadeIn>
          <p className="max-w-3xl text-base leading-9 text-muted">
            先不要急着谈法条。你点完这四个问题，系统会把你的答案组装成一份模拟应诉策略文书，再递交到虚拟法庭。
          </p>
        </FadeIn>
        <div className={`clarity-deck mt-14 ${canGenerate ? "is-complete" : ""}`}>
          {recyclingQuestion !== null && (() => {
            const item = questions[recyclingQuestion];

            return (
              <div className="clarity-recycle-ghost" aria-hidden="true">
                <div className={`clarity-card-shell ${answers[item.key] ? "is-completed" : ""}`}>
                  <span className="clarity-card-underlay" aria-hidden="true" />
                  <article className="clarity-question-card">
                    {answers[item.key] && (
                      <span className="clarity-complete-mark">✓</span>
                    )}
                    <div className="clarity-question-number text-5xl leading-none text-gold">
                      {item.number}
                    </div>
                    <h3 className="mt-6 min-h-16 text-lg font-light leading-8 text-white">
                      {item.title}
                    </h3>
                    <div className="mt-7 space-y-3">
                      {item.options.map((option) => (
                        <span
                          key={option}
                          className={`clarity-option block w-full border px-4 py-3 text-left text-sm ${
                            answers[item.key] === option ? "is-selected" : ""
                          }`}
                        >
                          {option}
                        </span>
                      ))}
                    </div>
                  </article>
                </div>
              </div>
            );
          })()}
          {questions.map((item, questionIndex) => {
            const slot = cardOrder.indexOf(questionIndex);
            const isActive = slot === 1 && !canGenerate;
            const isCompleted = Boolean(answers[item.key]);
            const isEnteringRight =
              transitioning && recyclingQuestion === questionIndex;

            return (
              <div
                key={item.key}
                className={`clarity-card-position clarity-slot-${slot} ${
                  isEnteringRight ? "is-entering-right" : ""
                }`}
              >
                <div
                  className={`clarity-card-shell ${
                    isActive ? "is-active" : ""
                  } ${isCompleted ? "is-completed" : ""}`}
                >
                  <span className="clarity-card-underlay" aria-hidden="true" />
                  <article className="clarity-question-card">
                    {isCompleted && (
                      <span className="clarity-complete-mark" aria-label="已完成">
                        ✓
                      </span>
                    )}
                    <div className="clarity-question-number text-5xl leading-none text-gold">
                      {item.number}
                    </div>
                    <h3 className="mt-6 min-h-16 text-lg font-light leading-8 text-white">
                      {item.title}
                    </h3>
                    <div className="mt-7 space-y-3">
                      {item.options.map((option) => (
                        <button
                          key={option}
                          className={`law-cursor clarity-option w-full border px-4 py-3 text-left text-sm ${
                            answers[item.key] === option
                              ? "is-selected"
                              : ""
                          }`}
                          disabled={!isActive || isCompleted || transitioning}
                          onClick={() =>
                            updateAnswer(
                              questionIndex,
                              item.key,
                              option,
                            )
                          }
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </article>
                </div>
              </div>
            );
          })}
        </div>
        <FadeIn className="clarity-brief-layout mt-16 grid grid-cols-[40%_56%] justify-between gap-8">
          <div className="clarity-lower-panel border border-white/[0.06] bg-[#202020] p-7">
            <p className="text-sm text-dim">已收集 {answeredCount}/4 个关键问题</p>
            <button
              className={`law-cursor generate-brief-button mt-6 rounded-full px-7 py-4 text-sm font-medium ${
                canGenerate ? "is-ready" : ""
              }`}
              disabled={!canGenerate}
              onClick={generateBrief}
            >
              生成模拟答辩状
            </button>
            <p className="mt-6 text-sm leading-8 text-dim">有些问题你回答不了？没关系。真正咨询时，我会帮你把“不确定”拆成可验证的线索。</p>
          </div>
          <div
            ref={documentRef}
            className="clarity-lower-panel clarity-document-panel relative min-h-[360px] overflow-hidden border border-white/[0.06] bg-ink p-7"
          >
            <div className="court-rail" aria-hidden="true">
              <span>文书</span>
              <span>建议</span>
            </div>
            <div className={`motion-document ${generated ? "is-generated" : ""}`}>
              <p className="text-xs tracking-[0.24em] text-ink/50">民事答辩策略摘要</p>
              <h4 className="mt-4 font-serif text-2xl text-ink">债务纠纷初步处理方案</h4>
              <ul className="mt-5 space-y-2 text-sm leading-7 text-ink/75">
                {GOOD_OUTCOMES.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </div>
            <div className={`court-house ${generated ? "is-ready" : ""}`}>
              <p className="font-serif text-3xl text-white">柴律建议</p>
              <p className="mt-4 text-sm leading-7 text-muted">
                {generated ? "文书已递交。留下手机号，接收这次模拟庭审信息。" : "等待文书生成。"}
              </p>
              {generated && (
                <div className="mt-6 flex gap-3">
                  <input
                    className="contact-input flex-1"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="输入手机号"
                    aria-label="输入手机号"
                  />
                  <button
                    className="law-cursor rounded-full bg-gold px-5 text-sm font-medium text-ink disabled:bg-white/10 disabled:text-white/35"
                    disabled={!phone.trim()}
                    onClick={() => setSent(true)}
                  >
                    发送
                  </button>
                </div>
              )}
              {sent && <p className="mt-5 text-sm leading-7 text-gold">虚拟法庭信息已生成：案由、证据清单、下一步风险点，稍后由柴律本人核对。</p>}
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

function Stage4Action() {
  return (
    <StageShell id="stage-4" className="bg-panel py-36">
      <div className="grid grid-cols-[35%_55%] justify-between gap-10">
        <FadeIn className="action-left">
          <p className="text-sm leading-8 text-dim">一般人的顾虑</p>
          <ul className="mt-10 space-y-7 text-xl font-light leading-9 text-muted">
            <li>证据不够怎么办？</li>
            <li>对方转移财产了怎么办？</li>
            <li>要不要先发个律师函？</li>
          </ul>
        </FadeIn>
        <FadeIn className="action-right">
          <p className="text-sm leading-8 text-dim">实战中的应对方式</p>
          <div className="mt-10 space-y-8 text-[17px] font-light leading-[1.95] text-text">
            <p>
              去年我处理过一起医疗纠纷。
              <br />
              事发是周五下午。我的第一反应不是抗议，而是第一时间要求封存监控录像和所有病历。周末医院行政空窗期，我同步联系卫健委施加行政压力。家属情绪激动——我把他们的情绪引导为有步骤的施压，而不是无意义的哭闹。
              <br />
              周一上午，院方中层干部出面。下午，院长直接谈判。
              <br />
              72小时内，我完成了证据固定、行政施压、策略谈判三步棋。最终推动进入医调委，获得了最高额赔偿。
            </p>
            <p className="font-medium leading-[2] text-white">
              这个案例和讨债不一样。但底层逻辑是相同的——
              <br />
              知道什么时候要快，什么时候要稳，
              <br />
              什么时候用程序施压，什么时候调动社会资源。
              <br />
              这就是一个律师在实战中的价值。
            </p>
          </div>
        </FadeIn>
      </div>
    </StageShell>
  );
}

function Stage5Breakthrough() {
  return (
    <StageShell id="stage-5" className="bg-ink py-36">
      <FadeIn className="max-w-4xl">
        <h2 className="font-serif text-[clamp(38px,4.8vw,58px)] font-normal leading-[1.35] text-white">
          很多案子真正的难点不是法律问题，是怎么破局。
        </h2>
      </FadeIn>
      <FadeIn className="mt-14 max-w-3xl">
        <p className="text-[17px] font-light leading-[2] text-text">
          我做电商时，负责过一款产品。市场被一个大代理商垄断了30%的份额。价格被锁死，客户关系也牢固。
          <br />
          我不打价格战。我转去分析了1000多条消费者的社媒讨论，发现他们对“产品改造升级”的需求最强烈。从成本可控、可量产、降低用户改装成本三个维度落地，我开发了一套高附加值配件。
          <br />
          把“卖标品”变成“卖解决方案”。最终从那个头部代理商手里，硬生生抢下一半市场份额。
        </p>
      </FadeIn>
      <FadeIn className="mt-20 max-w-2xl">
        <p className="font-serif text-2xl leading-[1.9] text-gold">
          在法律里，这叫什么？
          <br />
          这叫——在统一规则下，找到差异化的突破口。
        </p>
      </FadeIn>
    </StageShell>
  );
}

function Stage6Resolution() {
  return (
    <StageShell id="stage-6" className="bg-graphite py-40">
      <FadeIn className="max-w-3xl space-y-12">
        <p className="font-serif text-[clamp(32px,3.8vw,46px)] leading-[1.55] text-white">
          我没办法承诺每个案子都赢。
          <br />
          敢这么说的律师，你最好离他远一点。
        </p>
        <p className="text-[17px] font-light leading-[2] text-muted">
          但我可以承诺：我会让你在每一步都知道自己在什么位置、下一步是什么、最坏的情况你能不能承受、最大的机会在哪里。
        </p>
        <p className="text-[17px] font-light leading-[2] text-muted">
          让你从一个“被动等待结果的人”，
          <br />
          变成一个“参与控制过程的人”。
        </p>
        <p className="text-xl font-medium leading-[2] text-white">在很多案子里，这本身就是一种胜利。</p>
      </FadeIn>
    </StageShell>
  );
}

function Stage7Contact() {
  return (
    <StageShell id="stage-7" className="min-h-screen bg-ink">
      <div className="flex min-h-screen flex-col justify-center pt-20">
        <FadeIn>
          <h2 className="max-w-4xl font-serif text-[clamp(40px,5.4vw,70px)] font-normal leading-[1.34] text-white">
            如果你读到了这里，
            <br />
            我们之间已经建立了基本的共识。
            <br />
            接下来，轮到你了。
          </h2>
        </FadeIn>
        <FadeIn className="mt-14 max-w-2xl">
          <form className="space-y-5" onSubmit={(event) => event.preventDefault()}>
            <textarea className="contact-input min-h-36 resize-none" placeholder="你遇到什么事了？" aria-label="你遇到什么事了？" />
            <input className="contact-input" placeholder="你目前最担心的一个问题是？" aria-label="你目前最担心的一个问题是？" />
            <input className="contact-input" placeholder="你的联系方式（手机/微信）" aria-label="你的联系方式（手机/微信）" />
            <button className="law-cursor contact-submit-button bg-gold px-8 py-4 text-sm font-medium text-ink transition-colors duration-200 hover:bg-[#d8bd82]">
              发送给我
            </button>
          </form>
          <p className="mt-7 text-sm leading-8 text-dim">24小时内我本人回复。</p>
        </FadeIn>
        <footer className="mt-20 pb-8 text-xs leading-7 text-white/25">© 2026 Personal Lawyer. All rights reserved.</footer>
      </div>
    </StageShell>
  );
}

function GuidedHelpFlow({ onContact }) {
  return (
    <main>
      <Stage2Chaos />
      <Stage3Clarity />
      <AbilityMigration onContact={onContact} />
      <Stage4Action />
      <Stage5Breakthrough />
      <Stage6Resolution />
      <Stage7Contact />
    </main>
  );
}

function App() {
  const [route, setRoute] = useState("home");

  useEffect(() => {
    const directTarget = window.__pendingDirectStageTarget;
    if (route === "help" && directTarget) {
      window.__pendingDirectStageTarget = "";
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.getElementById(directTarget)?.scrollIntoView({ behavior: "auto" });
        });
      });
      return;
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [route]);

  const openContact = () => {
    setRoute("help");
    setTimeout(() => document.getElementById("stage-7")?.scrollIntoView({ behavior: "smooth" }), 120);
  };

  return (
    <div className="site-shell">
      <Navigation mode={route} onRoute={setRoute} />
      {route === "home" && (
        <main>
          <Stage1Hero onRoute={setRoute} />
        </main>
      )}
      {route === "self" && <SelfResolvePage onRoute={setRoute} />}
      {route === "help" && <GuidedHelpFlow onContact={openContact} />}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
