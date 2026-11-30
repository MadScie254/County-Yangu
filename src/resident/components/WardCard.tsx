import { Link } from 'react-router-dom';
import { X, Megaphone, FolderKanban, BellRing, ChevronRight, ClipboardList, Trophy, MessageCircleQuestion, Banknote } from 'lucide-react';
import { useMcaScoreboard, useProjects, useWardLeague } from '@/shared/api/hooks';
import { useI18n } from '@/shared/i18n';
import { subCountyById, wardById, wards } from '@/shared/config/county';
import type { WardStat } from '@/shared/api/types';
import type { SubCountyStat } from '@/shared/map/aggregate';
import type { MapSelection } from '@/shared/map/CountyMap';
import { buttonClass, IconButton } from '@/shared/ui/Button';
import { Meter, Ring } from '@/shared/ui/Meter';
import { Stat } from '@/shared/ui/Card';
import { cn } from '@/shared/lib/utils';

function trustTone(v: number | null): 'good' | 'warn' | 'bad' | 'brand' {
  if (v == null) return 'brand';
  return v >= 65 ? 'good' : v >= 45 ? 'warn' : 'bad';
}

/** Detail card for the ward (or sub-county) selected on the map. */
export function WardCard({ selection, stats, subStats, onSelect, onClose, className }: { selection: NonNullable<MapSelection>; stats: WardStat[]; subStats: SubCountyStat[]; onSelect: (s: MapSelection) => void; onClose: () => void; className?: string }) {
  const { t, number } = useI18n();

  if (selection.type === 'subcounty') {
    const sc = subStats.find((s) => s.id === selection.id);
    const list = wards.filter((w) => w.subCountyId === selection.id).sort((a, b) => a.name.localeCompare(b.name));
    const byId = new Map(stats.map((s) => [s.ward_id, s]));
    return (
      <div className={cn('flex max-h-full flex-col overflow-hidden rounded-[1.5rem] border border-line bg-surface shadow-pop animate-rise', className)}>
        <div className="flex items-start justify-between gap-3 p-4 pb-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{t('common.subCounty')}</p>
            <h2 className="font-display text-2xl font-extrabold">{sc?.name ?? subCountyById.get(selection.id)?.name}</h2>
          </div>
          <IconButton label={t('home.wardCard.close')} onClick={onClose} className="-mr-2 -mt-1">
            <X className="size-5" aria-hidden />
          </IconButton>
        </div>
        {sc && (
          <div className="grid grid-cols-3 gap-3 px-4 py-3">
            <Stat label={t('home.openIssues')} value={number(sc.open)} />
            <Stat label={t('home.overdue')} value={number(sc.overdue)} tone={sc.overdue > 0 ? 'bad' : undefined} />
            <Stat label={t('home.resolved')} value={number(sc.resolved)} tone="good" />
          </div>
        )}
        <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto border-t border-line">
          {list.map((w) => {
            const s = byId.get(w.id);
            return (
              <li key={w.id}>
                <button type="button" onClick={() => onSelect({ type: 'ward', id: w.id })} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-bg-2">
                  <span className="font-semibold">{w.name}</span>
                  <span className="flex items-center gap-2 text-sm text-muted">
                    <span className="font-data">{s ? number(s.open_reports) : '-'}</span>
                    <ChevronRight className="size-4" aria-hidden />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  const ward = wardById.get(selection.id);
  const s = stats.find((x) => x.ward_id === selection.id);
  const trust = s?.trust_index ?? null;
  return (
    <div className={cn('max-h-full overflow-y-auto overscroll-contain rounded-[1.5rem] border border-line bg-surface p-4 shadow-pop animate-rise', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-bold uppercase tracking-[0.14em] text-muted">{subCountyById.get(ward?.subCountyId ?? '')?.name}</p>
          <h2 className="font-display text-2xl font-extrabold leading-tight">{ward?.name ?? selection.id}</h2>
        </div>
        <IconButton label={t('home.wardCard.close')} onClick={onClose} className="-mr-2 -mt-1">
          <X className="size-5" aria-hidden />
        </IconButton>
      </div>

      <div className="mt-3 flex items-center gap-4">
        <Ring value={(trust ?? 0) / 100} tone={trustTone(trust)} label={`${t('home.trust')}: ${trust ?? t('home.noData')}`}>
          <span className="font-display text-xl font-extrabold leading-none">{trust == null ? '-' : Math.round(trust)}</span>
        </Ring>
        <div className="grid flex-1 grid-cols-3 gap-2">
          <Stat label={t('home.openIssues')} value={s ? number(s.open_reports) : '-'} />
          <Stat label={t('home.overdue')} value={s ? number(s.overdue_reports) : '-'} tone={s && s.overdue_reports > 0 ? 'bad' : undefined} />
          <Stat label={t('home.resolved')} value={s ? number(s.resolved_90d) : '-'} tone="good" />
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">{t('home.wardCard.trustHint')}</p>

      <WardPerformance wardId={selection.id} population={s?.population ?? null} />

      <div className="mt-4 flex flex-col gap-2">
        <Link to={`/report?ward=${selection.id}`} className={buttonClass('primary', 'md', 'w-full')}>
          <Megaphone className="size-4" aria-hidden /> {t('home.wardCard.reportHere', { ward: ward?.name ?? '' })}
        </Link>
        <div className="grid grid-cols-2 gap-2">
          <Link to={`/projects?ward=${selection.id}`} className={buttonClass('secondary', 'sm')}>
            <FolderKanban className="size-4" aria-hidden /> {t('home.wardCard.seeProjects')}
          </Link>
          <Link to={`/alerts?ward=${selection.id}`} className={buttonClass('secondary', 'sm')}>
            <BellRing className="size-4" aria-hidden /> {t('home.wardCard.getAlerts')}
          </Link>
          <Link to={`/ward/${selection.id}`} className={buttonClass('secondary', 'sm', 'col-span-2')}>
            <ClipboardList className="size-4" aria-hidden /> {t('loop.scorecard.view')}
          </Link>
        </div>
      </div>
    </div>
  );
}

/** How the ward is doing: its place in the ward league, whether its MCA answers residents, and the money spent there.
 *  Ranks wards, never people. Projects come from official reports, so this has content before any report is filed. */
function WardPerformance({ wardId, population }: { wardId: string; population: number | null }) {
  const { t, number, kes } = useI18n();
  const league = useWardLeague(30);
  const mca = useMcaScoreboard();
  const projects = useProjects();

  const ranked = (league.data?.wards ?? []).filter((w) => w.score != null).sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const at = ranked.findIndex((w) => w.ward_id === wardId);
  const row = at >= 0 ? ranked[at] : undefined;
  const pop = population;
  const pct = (part: number, whole: number) => (whole > 0 ? Math.round((100 * part) / whole) : 0);

  const score = mca.data?.find((m) => m.ward_id === wardId);
  const mine = (projects.data ?? []).filter((p) => p.ward_id === wardId);
  const value = mine.reduce((a, p) => a + (p.budget || 0), 0);
  const stalled = mine.filter((p) => p.status === 'stalled').length;

  return (
    <section aria-label={t('home.wardCard.performance')} className="mt-4 space-y-3 border-t border-line pt-3">
      <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{t('home.wardCard.performance')}</h3>

      <div className="flex gap-3">
        <Trophy className="mt-0.5 size-4 shrink-0 text-brand-strong" aria-hidden />
        <div className="min-w-0 flex-1">
          {row ? (
            <>
              <p className="text-sm font-semibold">{t('home.wardCard.rank', { rank: number(at + 1), total: number(ranked.length) })}</p>
              <div className="mt-2 space-y-1.5 text-xs text-muted">
                <Meter value={pct(row.fixed_on_time, row.due)} tone="good" label={`${t('home.wardCard.fixedOnTime')}: ${pct(row.fixed_on_time, row.due)}%`} />
                <Meter value={pct(row.acked_on_time, row.reports)} tone="info" label={`${t('home.wardCard.ackedOnTime')}: ${pct(row.acked_on_time, row.reports)}%`} />
                {pop ? <p>{t('home.wardCard.takingPart', { n: number(Math.round((1000 * row.taking_part) / pop)) })}</p> : null}
              </div>
            </>
          ) : (
            <p className="text-sm text-muted">{league.isLoading ? '...' : t('home.wardCard.notRanked')}</p>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <MessageCircleQuestion className="mt-0.5 size-4 shrink-0 text-info" aria-hidden />
        <p className="min-w-0 flex-1 text-sm">
          <span className="font-semibold">{t('home.wardCard.mca')}: </span>
          {score && score.asked > 0 ? t('home.wardCard.mcaLine', { answered: number(score.answered), asked: number(score.asked) }) : t('home.wardCard.mcaNone')}{' '}
          <Link to={`/ask?ward=${wardId}`} className="font-semibold underline underline-offset-2">{t('home.wardCard.ask')}</Link>
        </p>
      </div>

      <div className="flex gap-3">
        <Banknote className="mt-0.5 size-4 shrink-0 text-good" aria-hidden />
        <p className="min-w-0 flex-1 text-sm">
          <span className="font-semibold">{t('home.wardCard.money')}: </span>
          {mine.length > 0
            ? <>{t('home.wardCard.moneyLine', { count: number(mine.length), value: kes(value, { compact: true }) })}{stalled > 0 && <span className="font-semibold text-bad">{' '}{t('home.wardCard.stalledLine', { count: number(stalled) })}</span>}</>
            : t('home.wardCard.noProjects')}
        </p>
      </div>
    </section>
  );
}
