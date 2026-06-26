import React, { useEffect, useRef, useState } from "react";

const experienceCards = [
  {
    meta: "2019",
    title: "胡润“青年产业领袖”",
    description: "电商与新消费领域",
    image: "./media/ability/2019-hurun.png",
  },
  {
    meta: "2020",
    title: "福布斯中国“青年商业影响力”上榜者",
    description: "零售与电商赛道",
    image: "./media/ability/2020-forbes.jpg",
  },
  {
    meta: "2021",
    title: "达沃斯全球杰出青年社区成员",
    description: "全球青年领袖社群",
    image: "./media/ability/2021-davos.jpg",
  },
  {
    meta: "2023",
    title: "ALB“争议解决新星”",
    description: "转行法律后首个专业荣誉",
    image: "./media/ability/2023-alb.jpg",
  },
  {
    meta: "2024",
    title: "钱伯斯大中华区“商事潜质律师”",
    description: "国际法律评级认可",
    image: "./media/ability/2024-chambers.png",
  },
  {
    meta: "2024",
    title: "《财经》杂志“法商观察”专栏作者",
    description: "媒体与内容影响力",
    image: "./media/ability/2024-caijing.png",
    compact: true,
  },
];

const abilityCards = [
  {
    title: "深度拆解",
    description: "从混乱中抓住最关键的事实",
    image: "./media/ability/ability-depth.png",
    layout: "simple",
    texture: "grid",
  },
  {
    title: "找到突破口",
    description: "在看似无解的局面里找到切入点",
    image: "./media/ability/ability-breakthrough.png",
    layout: "simple",
    texture: "breakthrough",
  },
  {
    title: "有效表达",
    description: "把你的情况转化成有说服力的表达",
    image: "./media/ability/ability-expression.png",
    layout: "simple",
    texture: "lines",
  },
  {
    title: "预判风险",
    description: "在做决定前，告诉你最坏的情况",
    image: "./media/ability/ability-risk.jpg",
    layout: "simple",
    texture: "radar",
  },
];

const trustEndorsements = [
  "胡润“青年产业领袖”",
  "福布斯中国“青年商业影响力”上榜者",
  "达沃斯全球杰出青年社区成员",
  "ALB“争议解决新星”",
  "钱伯斯大中华区“商事潜质律师”",
  "《财经》杂志“法商观察”专栏作者",
];

function usePageScrollProgress(ref) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const node = ref.current;
      if (!node) return;

      const rect = node.getBoundingClientRect();
      const scrollableDistance = Math.max(rect.height - window.innerHeight, 1);
      const nextProgress = Math.min(Math.max(-rect.top / scrollableDistance, 0), 1);
      setProgress(nextProgress);
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);

    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [ref]);

  return progress;
}

function useRevealOnView(options = {}) {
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
      { threshold: 0.2, rootMargin: "0px 0px -10% 0px", ...options },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [options]);

  return [ref, visible];
}

function AbilityCard({ card, variant = "default" }) {
  const isTimeline = variant === "timeline";
  const textureClass = !isTimeline && card.texture ? `texture-${card.texture}` : "";
  const imageClass = card.image ? "has-image" : "";
  const compactClass = card.compact ? "is-compact" : "";

  return (
    <article
      className={`ability-card ${isTimeline ? "is-timeline" : ""} ${textureClass} ${imageClass} ${compactClass}`}
    >
      {card.image && (
        <div className="ability-card-image-wrap" aria-hidden="true">
          <img src={card.image} alt="" />
        </div>
      )}
      {!isTimeline && !card.image && <span className="ability-card-shade" aria-hidden="true" />}
      <div
        className={`${card.image ? "ability-card-copy" : "ability-card-content"} ${
          card.layout === "simple" ? "is-simple" : ""
        }`}
      >
        {card.meta && <p className="ability-card-meta">{card.meta}</p>}
        <h3>{card.title}</h3>
        <p className="ability-card-description">{card.description}</p>
      </div>
    </article>
  );
}

function ScrollingCardRow({ cards, direction = "right", offset = 0, variant = "default" }) {
  const repeatedCards = [...cards, ...cards];

  return (
    <div
      className="ability-row-parallax"
      style={{ transform: `translate3d(${offset}px, 0, 0)` }}
    >
      <div className={`ability-card-track ${direction === "right" ? "to-right" : "to-left"}`}>
        {repeatedCards.map((card, index) => (
          <AbilityCard card={card} variant={variant} key={`${card.title}-${index}`} />
        ))}
      </div>
    </div>
  );
}

function TrustEndorsement() {
  const [ref, visible] = useRevealOnView();

  return (
    <section ref={ref} className={`trust-endorsement ${visible ? "is-visible" : ""}`}>
      <h2>专业认可</h2>
      <div className="trust-list">
        {trustEndorsements.map((item, index) => (
          <p
            className="trust-item"
            style={{ "--trust-delay": `${0.35 + index * 0.05}s` }}
            key={item}
          >
            {item}
          </p>
        ))}
      </div>
    </section>
  );
}

export default function AbilityMigration({ onContact }) {
  const pageRef = useRef(null);
  const progress = usePageScrollProgress(pageRef);
  const parallaxDistance = progress * 150;

  return (
    <section id="stage-ability" ref={pageRef} className="ability-migration-page scroll-mt-20">
      <section className="ability-hero">
        <div className="ability-title-block">
          <h1>我的能力从哪里来</h1>
          <p>三段跨界经历，沉淀为四种法律能力</p>
        </div>

        <div className="ability-rows">
          <ScrollingCardRow
            cards={experienceCards}
            direction="right"
            offset={parallaxDistance}
            variant="timeline"
          />
          <ScrollingCardRow
            cards={abilityCards}
            direction="left"
            offset={-parallaxDistance}
          />
        </div>

        <TrustEndorsement />
      </section>
    </section>
  );
}
