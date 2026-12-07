import {
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  Clock3,
  Flame,
  Layers,
  Puzzle,
  BriefcaseBusiness,
  GraduationCap,
  MapPin,
} from "lucide-react";
import { useLearning } from "../app/context";
import { deriveProgress, dateKey, streak } from "../domain/learning";
import { activeThemes, catalogFor, resolveTheme } from "../domain/themes";
import { units, exercises, personalExercises } from "../content/course";
import { setMeta } from "../data/store";
import { SectionTitle } from "../components/common";
import type { Word } from "../domain/model";
export function Home({
  study,
  onAdd,
  onAddSentence,
}: {
  study: (words: Word[], review?: boolean) => void;
  onAdd: () => void;
  onAddSentence?: () => void;
}) {
  const { account, allWords: content, events, settings } = useLearning();
  const allWords = content.filter((w) => !w.sentence);
  const allSentences = [...exercises, ...personalExercises(content)];
  const sentenceCatalog = catalogFor(settings, "sentences");
  const today = new Set(
    events
      .filter((e) => dateKey(e.at) === dateKey(Date.now()))
      .map((e) => e.itemId),
  ).size;
  const due = allWords.filter((w) => deriveProgress(events, w.id).due);
  const dueSentences = allSentences.filter(
    (s) => deriveProgress(events, s.id).due,
  );
  const learned = allWords.filter(
    (w) => deriveProgress(events, w.id).status !== "new",
  ).length;
  const learnedSentences = allSentences.filter(
    (s) => deriveProgress(events, s.id).status !== "new",
  ).length;
  const topics = activeThemes(settings.themes).map((t) => ({
    ...units.find((u) => u.id === t.id),
    id: t.id,
    title: t.name,
    color: units.find((u) => u.id === t.id)?.color ?? "sage",
    description:
      units.find((u) => u.id === t.id)?.description ?? "用自己的主题整理表达。",
  }));
  const sentenceTopics = activeThemes(sentenceCatalog).map((t) => ({
    ...units.find((u) => u.id === t.id),
    id: t.id,
    title:
      t.id === "personal" && !settings.sentenceThemes && !settings.themes
        ? "我的句子"
        : t.name,
    color: units.find((u) => u.id === t.id)?.color ?? "lavender",
    description:
      units.find((u) => u.id === t.id)?.description ??
      "按泰语语序把词块连成完整表达。",
  }));
  const icons = [BriefcaseBusiness, GraduationCap, MapPin];
  function startSentencePractice(targetTheme?: string, targetId?: string) {
    if (targetTheme) {
      const resolved = resolveTheme(targetTheme, sentenceCatalog);
      const list = allSentences.filter(
        (e) => resolveTheme(e.theme, sentenceCatalog) === resolved,
      );
      const idx = targetId
        ? Math.max(
            0,
            list.findIndex((e) => e.id === targetId),
          )
        : Math.max(
            0,
            list.findIndex(
              (e) =>
                deriveProgress(events, e.id).due ||
                deriveProgress(events, e.id).status === "new",
            ),
          );
      void setMeta(`${account}:sentence`, {
        theme: resolved,
        index: idx,
      }).finally(() => {
        location.hash = "/sentences";
      });
      return;
    }
    const candidate =
      dueSentences[0] ??
      allSentences.find((e) => deriveProgress(events, e.id).status === "new") ??
      allSentences[0];
    if (candidate) {
      const resolved = resolveTheme(candidate.theme, sentenceCatalog);
      const list = allSentences.filter(
        (e) => resolveTheme(e.theme, sentenceCatalog) === resolved,
      );
      const idx = Math.max(
        0,
        list.findIndex((e) => e.id === candidate.id),
      );
      void setMeta(`${account}:sentence`, {
        theme: resolved,
        index: idx,
      }).finally(() => {
        location.hash = "/sentences";
      });
    } else {
      location.hash = "/sentences";
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR EVERYDAY THAI</p>
          <h1>让泰语，走进你的日常。</h1>
          <p className="muted">从熟悉的生活出发，每天多懂一点，多说一点。</p>
        </div>
        <span className="date-chip">
          {new Intl.DateTimeFormat("zh-CN", {
            month: "long",
            day: "numeric",
            weekday: "long",
            timeZone: "Asia/Bangkok",
          }).format(new Date())}
        </span>
      </div>
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-badge">
            <Sparkles size={15} /> 少量练习，持续进步
          </span>
          <h2>
            今天的表达，
            <br />
            从词与句开始。
          </h2>
          <p>
            看泰文，读罗马音，把词汇变成
            <br className="desktop-break" />
            真正说得出口的句子。
          </p>
          <div className="button-row">
            <button
              className="primary"
              onClick={() =>
                study(
                  allWords
                    .filter(
                      (w) =>
                        w.enrichment !== "pending" &&
                        deriveProgress(events, w.id).status === "new",
                    )
                    .slice(0, Math.max(1, settings.goal - today)),
                )
              }
            >
              开始学习 <ArrowRight size={18} />
            </button>
            <button
              className="secondary"
              onClick={() => startSentencePractice()}
            >
              拼句练习 <Puzzle size={17} />
            </button>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="art-card art-back">每天一点</div>
          <div className="art-card art-front">
            <span className="art-label">A WORD FOR TODAY</span>
            <span className="art-thai">เรียนรู้</span>
            <span className="art-roman">rian¹-ruu⁴</span>
            <span className="art-meaning">学习 · 了解</span>
            <span className="art-line" />
          </div>
          <span className="art-spark">✦</span>
        </div>
      </section>
      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-icon sage">
            <Layers />
          </span>
          <div>
            <span className="stat-number">
              {learned}
              <small> 个</small>
            </span>
            <p>已学习词汇 · {learnedSentences} 个句子</p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon peach">
            <Flame />
          </span>
          <div>
            <span className="stat-number">
              {streak(events)}
              <small> 天</small>
            </span>
            <p>连续学习</p>
          </div>
        </div>
        <div className="stat-card goal-card">
          <span className="stat-icon lavender">
            <Clock3 />
          </span>
          <div>
            <span className="stat-number">
              {today}
              <small> / {settings.goal}</small>
            </span>
            <p>今日学习目标</p>
          </div>
          <div className="mini-progress">
            <span
              style={{
                width: `${Math.min(100, (today / settings.goal) * 100)}%`,
              }}
            />
          </div>
        </div>
      </div>
      <div className="home-sections">
        <div className="home-grid">
          <section aria-label="词语学习部分">
            <SectionTitle
              eyebrow="PART 01 · WORDS"
              title="第一部分：词语学习"
              action="全部词汇"
              onAction={() => (location.hash = "/vocabulary")}
            />
            <div className="unit-list">
              {topics.map((unit, i) => {
                const Icon = icons[i] ?? Layers;
                const words = allWords.filter(
                  (w) => resolveTheme(w.theme, settings.themes) === unit.id,
                );
                const done = words.filter(
                  (w) => deriveProgress(events, w.id).status !== "new",
                ).length;
                return (
                  <button
                    key={unit.id}
                    className="unit-card"
                    onClick={() => study(words)}
                  >
                    <span className={`unit-icon ${unit.color}`}>
                      <Icon size={25} />
                    </span>
                    <div className="unit-copy">
                      <span className="unit-number">WORD UNIT 0{i + 1}</span>
                      <h3>{unit.title}</h3>
                      <p>{unit.description}</p>
                      <div className="unit-bottom">
                        <span>{words.length} 个词语</span>
                        <span>
                          {done}/{words.length}
                        </span>
                      </div>
                      <div className="progress-track">
                        <span
                          style={{
                            width: `${words.length ? (done / words.length) * 100 : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                    <ArrowUpRight size={21} />
                  </button>
                );
              })}
            </div>
          </section>
          <aside className="home-aside">
            <section className="review-panel">
              <span className="tiny-label">KEEP WORDS FRESH</span>
              <div className="review-symbol">
                <Clock3 size={28} />
              </div>
              <h3>
                {due.length ? "温故，也是一种进步。" : "记住，从复习开始。"}
              </h3>
              <p>
                {due.length
                  ? `${due.length} 个词语到了复习时间。先巩固，再继续。`
                  : "学过的词语会按掌握情况安排复习，到了时间会出现在这里。"}
              </p>
              <button
                className="secondary"
                disabled={!due.length}
                onClick={() => study(due, true)}
              >
                {due.length ? `复习 ${due.length} 个词语` : "暂时没有到期词语"}
                <ArrowRight size={16} />
              </button>
            </section>
            <section className="personal-panel">
              <span className="tiny-label">MAKE IT YOURS</span>
              <h3>把遇见的词，留下来。</h3>
              <p>聊天、课堂或工作里遇到的新词，都可以成为你的下一张学习卡。</p>
              <button className="text-button" onClick={onAdd}>
                添加到我的词库 <ArrowRight size={16} />
              </button>
            </section>
          </aside>
        </div>
        <div className="home-grid">
          <section aria-label="句子练习部分">
            <SectionTitle
              eyebrow="PART 02 · SENTENCES"
              title="第二部分：拼句练习"
              action="全部句子"
              onAction={() => (location.hash = "/sentences")}
            />
            <div className="unit-list">
              {sentenceTopics.map((unit, i) => {
                const Icon = icons[i] ?? Puzzle;
                const sentences = allSentences.filter(
                  (e) =>
                    resolveTheme(e.theme, sentenceCatalog) === unit.id,
                );
                const done = sentences.filter(
                  (e) => deriveProgress(events, e.id).status !== "new",
                ).length;
                return (
                  <button
                    key={unit.id}
                    className="unit-card"
                    onClick={() => startSentencePractice(unit.id)}
                  >
                    <span className={`unit-icon ${unit.color}`}>
                      <Icon size={25} />
                    </span>
                    <div className="unit-copy">
                      <span className="unit-number">
                        SENTENCE UNIT 0{i + 1}
                      </span>
                      <h3>{unit.title}</h3>
                      <p>{unit.description}</p>
                      <div className="unit-bottom">
                        <span>{sentences.length} 个句子</span>
                        <span>
                          {done}/{sentences.length}
                        </span>
                      </div>
                      <div className="progress-track">
                        <span
                          style={{
                            width: `${sentences.length ? (done / sentences.length) * 100 : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                    <ArrowUpRight size={21} />
                  </button>
                );
              })}
            </div>
          </section>
          <aside className="home-aside">
            <section className="review-panel">
              <span className="tiny-label">PUT WORDS TOGETHER</span>
              <div className="review-symbol">
                <Puzzle size={28} />
              </div>
              <h3>
                {dueSentences.length
                  ? "句型熟悉了，开口更自然。"
                  : "连词成句，巩固语序。"}
              </h3>
              <p>
                {dueSentences.length
                  ? `${dueSentences.length} 个句子到了复习时间。动手拼一遍，加深语感。`
                  : "练习过的句子会按间隔安排复习；也可以随时进入拼句练习。"}
              </p>
              <button
                className="secondary"
                disabled={!allSentences.length}
                onClick={() =>
                  dueSentences.length
                    ? startSentencePractice(
                        dueSentences[0].theme,
                        dueSentences[0].id,
                      )
                    : startSentencePractice()
                }
              >
                {dueSentences.length
                  ? `复习 ${dueSentences.length} 个句子`
                  : "进入拼句练习"}
                <ArrowRight size={16} />
              </button>
            </section>
            <section className="personal-panel">
              <span className="tiny-label">BUILD YOUR SENTENCES</span>
              <h3>把常用的话，做成拼句。</h3>
              <p>录入日常整句并划分词块，随时练习地道的泰语表达顺序。</p>
              <button
                className="text-button"
                onClick={() =>
                  onAddSentence ? onAddSentence() : (location.hash = "/sentences")
                }
              >
                添加到我的句库 <ArrowRight size={16} />
              </button>
            </section>
          </aside>
        </div>
      </div>
      <p className="content-note">
        首批内容为待核对学习样例。罗马音辅助发音，不替代泰文与可靠音频。
      </p>
    </>
  );
}
