import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  CircleDollarSign,
  Clock,
  Dumbbell,
  Filter,
  Globe2,
  MapPin,
  Shield,
  Sparkles,
  Trophy,
  UserRound,
  UsersRound,
} from "lucide-react";
import { cities, matches, matchStages } from "./data/matches";
import { confederations, getTeamByName, getTeamBySlug, groups, teams } from "./data/teams";
import { dataNotice, dataSources } from "./data/sources";
import { featuredProfileMap, valueUpdatedAt } from "./data/featuredTeams";
import { getSquadPlayers, marketValueScore } from "./data/extendedSquads";
import { getProjectedPoints } from "./data/groupPoints";
import { getPlayerPhoto } from "./data/playerPhotos";
import type { Match, Player, Team } from "./types";

const navItems = [
  { href: "/", label: "总览" },
  { href: "/schedule", label: "赛程" },
  { href: "/teams", label: "球队" },
];

const strongestTeamSlugs = [
  "argentina",
  "france",
  "brazil",
  "england",
  "spain",
  "portugal",
  "germany",
  "netherlands",
];

function usePathname() {
  const [pathname, setPathname] = useState(window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = (href: string) => {
    if (href !== window.location.pathname) {
      window.history.pushState({}, "", href);
      setPathname(href);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return { pathname, navigate };
}

function App() {
  const { pathname, navigate } = usePathname();
  const teamSlug = pathname.startsWith("/teams/") ? decodeURIComponent(pathname.replace("/teams/", "")) : null;

  return (
    <div className="app">
      <Header pathname={pathname} navigate={navigate} />
      <main>
        {pathname === "/" && <Home navigate={navigate} />}
        {pathname === "/schedule" && <SchedulePage navigate={navigate} />}
        {pathname === "/teams" && <TeamsPage navigate={navigate} />}
        {teamSlug && <TeamDetailPage slug={teamSlug} navigate={navigate} />}
        {!["/", "/schedule", "/teams"].includes(pathname) && !teamSlug && <NotFound navigate={navigate} />}
      </main>
      <Footer />
    </div>
  );
}

function Header({ pathname, navigate }: { pathname: string; navigate: (href: string) => void }) {
  return (
    <header className="site-header">
      <button className="brand" onClick={() => navigate("/")} aria-label="返回总览">
        <span className="brand-mark">26</span>
        <span>
          <strong>北美赛场观察室</strong>
          <small>World Cup 2026 Forecast</small>
        </span>
      </button>
      <nav className="nav" aria-label="主导航">
        {navItems.map((item) => (
          <button
            key={item.href}
            className={pathname === item.href ? "active" : ""}
            onClick={() => navigate(item.href)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
}

function Home({ navigate }: { navigate: (href: string) => void }) {
  const opener = matches[0];
  const final = matches[matches.length - 1];
  const daysToKickoff = Math.max(
    0,
    Math.ceil((new Date("2026-06-11T20:00:00+08:00").getTime() - Date.now()) / 86400000),
  );
  const featuredTeams = strongestTeamSlugs
    .map((slug) => getTeamBySlug(slug))
    .filter((team): team is Team => Boolean(team));

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">2026 美加墨世界杯 · 1.0 数据版</p>
          <h1>赛程、球队和早期预测放在同一个战术板上。</h1>
          <p className="lede">
            先把基础数据跑通：104 场赛程、48 支球队、16 支热门队详版分析，以及每支球队可访问的详情页。
          </p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => navigate("/schedule")}>
              <CalendarDays size={18} /> 看赛程
            </button>
            <button className="ghost-button" onClick={() => navigate("/teams")}>
              <UsersRound size={18} /> 查球队
            </button>
          </div>
        </div>
        <div className="hero-panel" aria-label="赛事关键数据">
          <Stat label="距离揭幕战" value={`${daysToKickoff} 天`} />
          <Stat label="参赛球队" value="48" />
          <Stat label="总场次" value="104" />
          <Stat label="比赛城市" value="16" />
        </div>
      </section>

      <section className="section-grid">
        <InfoCard title="揭幕战" icon={<Trophy size={20} />}>
          <MatchCompact match={opener} />
        </InfoCard>
        <InfoCard title="决赛地标" icon={<MapPin size={20} />}>
          <MatchCompact match={final} />
        </InfoCard>
        <InfoCard title="数据口径" icon={<Sparkles size={20} />}>
          <p>{dataNotice}</p>
        </InfoCard>
      </section>

      <section className="content-band">
        <div className="section-heading">
          <p className="eyebrow">Featured teams</p>
          <h2>热门队详版入口</h2>
        </div>
        <div className="team-strip">
          {featuredTeams.map((team) => (
            <TeamCard key={team.slug} team={team} navigate={navigate} compact />
          ))}
        </div>
      </section>
    </>
  );
}

function SchedulePage({ navigate }: { navigate: (href: string) => void }) {
  const [group, setGroup] = useState("全部");
  const [stage, setStage] = useState("全部");
  const [city, setCity] = useState("全部");
  const [team, setTeam] = useState("");

  const filteredMatches = useMemo(
    () =>
      matches.filter((match) => {
        const groupOk = group === "全部" || match.group === group;
        const stageOk = stage === "全部" || match.stage === stage;
        const cityOk = city === "全部" || match.city === city;
        const teamOk = !team || `${match.home}${match.away}`.includes(team.trim());
        return groupOk && stageOk && cityOk && teamOk;
      }),
    [city, group, stage, team],
  );
  const matchSections = useMemo(() => {
    const sections = new Map<string, { key: string; title: string; group?: string; matches: Match[] }>();

    filteredMatches.forEach((match) => {
      const key = match.group ? `group-${match.group}` : `stage-${match.stage}`;
      const title = match.group ? `${match.group} 组 · 小组赛` : match.stage;
      const existing = sections.get(key);

      if (existing) {
        existing.matches.push(match);
      } else {
        sections.set(key, { key, title, group: match.group, matches: [match] });
      }
    });

    return Array.from(sections.values());
  }, [filteredMatches]);

  return (
    <section className="page-shell">
      <PageTitle eyebrow="Schedule" title="104 场赛程显示页" description="按小组、阶段、城市和球队名快速筛选。淘汰赛暂以晋级席位显示。" />
      <div className="filters">
        <SelectFilter icon={<Filter size={16} />} label="阶段" value={stage} onChange={setStage} options={["全部", ...matchStages]} />
        <SelectFilter label="小组" value={group} onChange={setGroup} options={["全部", ...groups]} />
        <SelectFilter label="城市" value={city} onChange={setCity} options={["全部", ...cities]} />
        <label className="search-box">
          <span>球队</span>
          <input value={team} onChange={(event) => setTeam(event.target.value)} placeholder="输入球队名" />
        </label>
      </div>

      <div className="schedule-sections">
        {matchSections.map((section) => (
          <section className={`schedule-section group-tone-${section.group ?? "knockout"}`} key={section.key}>
            <div className="schedule-section-title">
              <span>{section.title}</span>
              <small>{section.matches.length} 场</small>
            </div>
            <div className="match-list">
              {section.matches.map((match) => (
                <article className="match-card" key={match.id}>
                  <div className="match-meta">
                    <span>#{match.id}</span>
                    <span>{match.stage}</span>
                    {match.group && <span>{match.group} 组</span>}
                  </div>
                  <div className="match-main">
                    <button onClick={() => openTeam(match.home, navigate)}><TeamName name={match.home} /></button>
                    <strong>vs</strong>
                    <button onClick={() => openTeam(match.away, navigate)}><TeamName name={match.away} /></button>
                  </div>
                  <div className="match-foot">
                    <span><Clock size={15} /> {match.date} {match.time}</span>
                    <span><MapPin size={15} /> {match.city} · {match.venue}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}

function TeamsPage({ navigate }: { navigate: (href: string) => void }) {
  const [group, setGroup] = useState("全部");
  const [confed, setConfed] = useState("全部");
  const [scope, setScope] = useState("全部");

  const filteredTeams = useMemo(
    () =>
      teams.filter((team) => {
        const groupOk = group === "全部" || team.group === group;
        const confedOk = confed === "全部" || team.confederation === confed;
        const scopeOk = scope === "全部" || (scope === "热门队" ? team.featured : !team.featured);
        return groupOk && confedOk && scopeOk;
      }),
    [confed, group, scope],
  );
  const teamSections = useMemo(() => {
    const sections = new Map<string, Team[]>();

    filteredTeams.forEach((team) => {
      const groupTeams = sections.get(team.group) ?? [];
      groupTeams.push(team);
      sections.set(team.group, groupTeams);
    });

    return Array.from(sections.entries())
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([groupName, groupTeams]) => ({
        group: groupName,
        teams: groupTeams.sort((left, right) => {
          const pointsDiff = getProjectedPoints(right) - getProjectedPoints(left);
          if (pointsDiff !== 0) {
            return pointsDiff;
          }
          return (left.ranking ?? 999) - (right.ranking ?? 999);
        }),
      }));
  }, [filteredTeams]);

  return (
    <section className="page-shell">
      <PageTitle eyebrow="Teams" title="48 支球队列表" description="热门队提供完整预测档案，其他球队保留统一详情结构和基础信息。" />
      <div className="filters">
        <SelectFilter label="小组" value={group} onChange={setGroup} options={["全部", ...groups]} />
        <SelectFilter label="洲际" value={confed} onChange={setConfed} options={["全部", ...confederations]} />
        <SelectFilter label="资料" value={scope} onChange={setScope} options={["全部", "热门队", "精简队"]} />
      </div>
      <div className="team-sections">
        {teamSections.map((section) => (
          <section className={`team-section group-tone-${section.group}`} key={section.group}>
            <div className="team-section-title">
              <span>{section.group} 组</span>
              <small>按预测积分倒序</small>
            </div>
            <div className="teams-grid">
              {section.teams.map((team) => (
                <TeamCard key={team.slug} team={team} navigate={navigate} showPoints />
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}

function TeamDetailPage({ slug, navigate }: { slug: string; navigate: (href: string) => void }) {
  const team = getTeamBySlug(slug);

  if (!team) {
    return <NotFound navigate={navigate} />;
  }

  const profile = featuredProfileMap.get(slug);
  const squadPlayers = profile ? getSquadPlayers(slug, profile.players) : [];
  const teamMatches = matches.filter((match) => match.home === team.name || match.away === team.name);
  const fallbackStrengths = [`${team.confederation} 赛区代表`, `${team.tags.join("、")}`, "小组赛目标明确"];
  const fallbackRisks = ["详细阵容与身价待最终名单确认", "与同组强队对抗时需要提升稳定性"];

  return (
    <section className="detail-shell">
      <button className="back-button" onClick={() => navigate("/teams")}>
        <ChevronLeft size={18} /> 返回球队列表
      </button>
      <div className="detail-hero">
        <div>
          <p className="eyebrow">{team.group} 组 · {team.confederation}</p>
          <h1><Flag team={team} large />{team.name}</h1>
          <p>{profile?.overview ?? `${team.name} 已进入 2026 世界杯正赛资料库，当前为精简档案，后续可扩展完整球员池、战术报告和概率预测。`}</p>
          <div className="tag-row">
            {team.tags.map((tag) => <span key={tag}>{tag}</span>)}
          </div>
        </div>
        <div className="rating-stack">
          <Stat label="世界排名" value={team.ranking ? `#${team.ranking}` : "待定"} />
          <Stat label="参赛次数" value={team.appearances ? `${team.appearances}` : "待定"} />
          <Stat label="资料级别" value={team.featured ? "详版" : "精简"} />
        </div>
      </div>

      <div className="detail-grid">
        <InfoCard title="实力介绍" icon={<Dumbbell size={20} />}>
          <p>{profile?.tacticalStyle ?? `${team.name} 的 1.0 档案以基础信息为主，暂按小组对手、洲际属性和近期大赛标签做初步观察。`}</p>
          <PillList items={profile?.strengths ?? fallbackStrengths} />
        </InfoCard>
        <InfoCard title="成绩初步预测" icon={<Trophy size={20} />}>
          <p><strong>{profile?.prediction.tier ?? "小组竞争者"}</strong></p>
          <p>{profile?.prediction.groupStage ?? "以争取小组出线为首要目标。"}</p>
          <p>上限：{profile?.prediction.ceiling ?? "16强"}</p>
          <PillList items={profile?.prediction.risks ?? fallbackRisks} tone="risk" />
        </InfoCard>
        <InfoCard title="教练介绍" icon={<UserRound size={20} />}>
          {profile ? (
            <>
              <p><strong>{profile.coach.name}</strong>{profile.coach.age ? ` · ${profile.coach.age}岁` : ""}</p>
              <p>{profile.coach.intro}</p>
              <p>{profile.coach.style}</p>
            </>
          ) : (
            <p>教练资料待最终确认，1.0 先保留详情模块，便于后续补全。</p>
          )}
        </InfoCard>
      </div>

      <section className="content-band">
        <div className="section-heading">
          <p className="eyebrow">Squad watchlist</p>
          <h2>预测22人大名单</h2>
          <span className="data-badge"><CircleDollarSign size={16} /> 按估算身价倒序 · 非官方估算 · 更新于 {valueUpdatedAt}</span>
        </div>
        {profile ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>姓名</th>
                  <th>年龄</th>
                  <th>位置</th>
                  <th>估算身价</th>
                </tr>
              </thead>
              <tbody>
                {squadPlayers.map((player, index) => (
                  <PlayerRow key={player.name} index={index} player={player} />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-panel">预测22人大名单待更新。最终名单公布前，非热门队暂不填入具体球员身价。</div>
        )}
      </section>

      <section className="content-band">
        <div className="section-heading">
          <p className="eyebrow">Group path</p>
          <h2>小组赛路径</h2>
        </div>
        <div className="match-list slim">
          {teamMatches.map((match) => <MatchCompact key={match.id} match={match} />)}
        </div>
      </section>
    </section>
  );
}

function TeamCard({
  team,
  navigate,
  compact = false,
  showPoints = false,
}: {
  team: Team;
  navigate: (href: string) => void;
  compact?: boolean;
  showPoints?: boolean;
}) {
  return (
    <article className={compact ? "team-card compact" : "team-card"}>
      <div className="team-card-top">
        <span className="group-chip">{team.group}</span>
        {team.featured && <span className="featured-chip">详版</span>}
        {showPoints && <span className="points-chip">{getProjectedPoints(team)} 分</span>}
      </div>
      <h3><Flag team={team} />{team.name}</h3>
      <p>{team.englishName}</p>
      <div className="team-meta">
        <span><Globe2 size={14} /> {team.confederation}</span>
        <span><Shield size={14} /> {team.ranking ? `#${team.ranking}` : "待定"}</span>
      </div>
      <button onClick={() => navigate(`/teams/${team.slug}`)}>
        查看详情 <ArrowRight size={16} />
      </button>
    </article>
  );
}

function PlayerRow({ index, player }: { index: number; player: Player }) {
  const photoUrl = getPlayerPhoto(player.name);
  const shouldShowPhoto = marketValueScore(player.marketValue) > 60 && Boolean(photoUrl);

  return (
    <tr>
      <td>{index + 1}</td>
      <td>
        <span className="player-name-cell">
          {shouldShowPhoto && (
            <img
              className="player-avatar"
              src={photoUrl}
              alt={`${player.name}头像`}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
            />
          )}
          <span>{player.name}</span>
        </span>
      </td>
      <td>{player.age}</td>
      <td>{player.position}</td>
      <td>{player.marketValue}</td>
    </tr>
  );
}

function PageTitle({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="page-title">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}

function SelectFilter({
  icon,
  label,
  value,
  onChange,
  options,
}: {
  icon?: ReactNode;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="select-filter">
      <span>{icon}{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}

function InfoCard({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <article className="info-card">
      <div className="info-card-title">
        {icon}
        <h3>{title}</h3>
      </div>
      {children}
    </article>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function MatchCompact({ match }: { match: Match }) {
  return (
    <article className="compact-match">
      <div>
        <strong><TeamName name={match.home} /> <span>vs</span> <TeamName name={match.away} /></strong>
        <p>{match.stage}{match.group ? ` · ${match.group} 组` : ""}</p>
      </div>
      <div>
        <p>{match.date} {match.time}</p>
        <p>{match.city} · {match.venue}</p>
      </div>
    </article>
  );
}

function PillList({ items, tone = "normal" }: { items: string[]; tone?: "normal" | "risk" }) {
  return (
    <div className={`pill-list ${tone}`}>
      {items.map((item) => <span key={item}>{item}</span>)}
    </div>
  );
}

function TeamName({ name }: { name: string }) {
  const team = getTeamByName(name);

  return (
    <span className="team-name">
      {team && <Flag team={team} />}
      <span>{name}</span>
    </span>
  );
}

function Flag({ team, large = false }: { team: Team; large?: boolean }) {
  if (team.flagCode) {
    return (
      <img
        className={large ? "headline-flag flag-img" : "team-flag flag-img"}
        src={`https://flagcdn.com/${team.flagCode}.svg`}
        alt=""
        aria-hidden="true"
      />
    );
  }

  return <span className={large ? "headline-flag" : "team-flag"} aria-hidden="true">{team.flag}</span>;
}

function Footer() {
  return (
    <footer className="footer">
      <p>{dataNotice}</p>
      <div>
        {dataSources.map((source) => (
          <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label}</a>
        ))}
      </div>
    </footer>
  );
}

function NotFound({ navigate }: { navigate: (href: string) => void }) {
  return (
    <section className="page-shell">
      <PageTitle eyebrow="404" title="页面没有找到" description="这个路由还没有进入 1.0 范围。" />
      <button className="primary-button" onClick={() => navigate("/")}>回到总览</button>
    </section>
  );
}

function openTeam(name: string, navigate: (href: string) => void) {
  const slug = teams.find((team) => team.name === name || team.englishName === name)?.slug;
  if (slug) {
    navigate(`/teams/${slug}`);
  }
}

export default App;
