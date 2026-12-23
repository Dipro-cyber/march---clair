import React from 'react';
import { Award, Download, RotateCcw } from 'lucide-react';
import {
  Language,
  LessonId,
  STALLS,
  StallId,
  TERMS,
} from '../data/content';
import { NetworkState } from '../shared/simWallet';
import { computeMarketStreetNodes } from '../shared/gameMechanics';
import { LazyStallIllustration } from './LazyIllustrations';
import { MarketStreetMap } from './MarketStreetMap';
import { SatsPurseJar } from './SatsPurseJar';

interface ProgressScreenProps {
  lang: Language;
  selectedStall: StallId;
  completedLessons: LessonId[];
  quizScores: Record<number, number>;
  hintsUsedByLesson: Record<number, number>;
  seenTerms: string[];
  balanceSats: number;
  network: NetworkState | null;
  onStartLesson: (lessonId: LessonId) => void;
  onOpenLessonCard: (lessonId: LessonId) => void;
  onResetAll: () => void;
}

export function ProgressScreen({
  lang,
  selectedStall,
  completedLessons,
  quizScores,
  hintsUsedByLesson,
  seenTerms,
  balanceSats,
  onStartLesson,
  onOpenLessonCard,
  onResetAll,
}: ProgressScreenProps) {
  const stall = STALLS[selectedStall];
  const allTerms = Object.values(TERMS);
  const totalStars = computeMarketStreetNodes(
    completedLessons,
    quizScores,
    hintsUsedByLesson
  ).reduce((sum, node) => sum + node.stars, 0);

  function escapeXml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function handleDownloadCertificate(): void {
    const title =
      lang === 'fr'
        ? 'Certificat de Pratique — Marché Éclair'
        : 'Practice Certificate — Marché Éclair';
    const subtitle =
      lang === 'fr'
        ? 'Bitcoin Lightning · Mode Pratique (zéro donnée personnelle)'
        : 'Bitcoin Lightning · Practice Mode (zero personal data)';
    const lessonsLabel =
      lang === 'fr'
        ? `Leçons terminées : ${completedLessons.length} / 6`
        : `Lessons completed: ${completedLessons.length} / 6`;
    const starsLabel =
      lang === 'fr'
        ? `Étoiles obtenues : ${totalStars} / 18`
        : `Stars earned: ${totalStars} / 18`;
    const stallLabel =
      lang === 'fr'
        ? `Étal actif : ${stall.name.fr}`
        : `Active stall: ${stall.name.en}`;
    const footer =
      lang === 'fr'
        ? 'Généré hors ligne sur votre appareil · Aucun nom ni téléphone stocké'
        : 'Generated offline on your device · No name or phone number stored';

    const starGlyphs = Array.from({ length: 6 }, (_, idx) => {
      const earned = idx < completedLessons.length;
      const cx = 215 + idx * 74;
      const fill = earned ? '#F2B01E' : '#E7DFCE';
      const stroke = '#1B1B1F';
      return `<circle cx="${cx}" cy="355" r="20" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/><text x="${cx}" y="362" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="800" fill="${stroke}">${idx + 1}</text>`;
    }).join('');

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500" role="img" aria-label="${escapeXml(title)}">
  <rect width="800" height="500" rx="28" fill="#FFF6E5" stroke="#1F2A6B" stroke-width="8"/>
  <rect x="20" y="20" width="760" height="460" rx="20" fill="#FFFDF9" stroke="#D9582B" stroke-width="3" stroke-dasharray="10 6"/>
  <polygon points="400,52 414,82 446,82 420,102 429,134 400,115 371,134 380,102 354,82 386,82" fill="#F2B01E" stroke="#1B1B1F" stroke-width="3"/>
  <text x="400" y="176" text-anchor="middle" font-family="sans-serif" font-size="30" font-weight="800" fill="#1F2A6B">${escapeXml(title)}</text>
  <text x="400" y="208" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="600" fill="#D9582B">${escapeXml(subtitle)}</text>
  <rect x="110" y="236" width="580" height="82" rx="16" fill="#FFF6E5" stroke="#1F2A6B" stroke-width="2"/>
  <text x="400" y="269" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#1B1B1F">${escapeXml(stallLabel)}</text>
  <text x="400" y="301" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="700" fill="#2E7D4F">${escapeXml(lessonsLabel)}   ·   ${escapeXml(starsLabel)}</text>
  ${starGlyphs}
  <line x1="160" y1="406" x2="640" y2="406" stroke="#1F2A6B" stroke-opacity="0.25" stroke-width="2"/>
  <text x="400" y="440" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#1B1B1F" fill-opacity="0.72">${escapeXml(footer)}</text>
</svg>`;

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'marche-eclair-certificat.svg';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="space-y-6">
      {/* Summary Header Card */}
      <section className="bg-[#FFFDF9] border-2 border-[#1F2A6B] rounded-2xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-[#1B1B1F]/15">
          <div className="space-y-1">
            <div className="text-sm font-bold text-[#D9582B]">
              {lang === 'fr'
                ? 'Carnet de route · Sauvegardé sur votre téléphone'
                : 'Market passbook · Saved on your phone'}
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1F2A6B]">
              {lang === 'fr'
                ? 'Vos Progrès au Marché Éclair'
                : 'Your Progress at Marché Éclair'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {completedLessons.length >= 1 && (
              <button
                type="button"
                data-testid="download-certificate-button"
                onClick={handleDownloadCertificate}
                className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#1F2A6B] hover:bg-[#151d4d] text-[#FFF6E5] border-2 border-[#1B1B1F] font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Award className="w-4 h-4 shrink-0 text-[#F2B01E]" aria-hidden="true" />
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'fr'
                    ? 'Télécharger le certificat (SVG)'
                    : 'Download certificate (SVG)'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={onResetAll}
              className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FFF6E5] hover:bg-white text-[#D9582B] border-2 border-[#D9582B] font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {lang === 'fr'
                  ? 'Réinitialiser l’entraînement'
                  : 'Reset practice progress'}
              </span>
            </button>
          </div>
        </div>

        {/* 3 Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#FFF6E5] border-2 border-[#1F2A6B] rounded-2xl p-4 space-y-1">
            <div className="text-sm font-bold text-[#1F2A6B]">
              {lang === 'fr' ? 'Leçons terminées' : 'Lessons completed'}
            </div>
            <div
              data-testid="progress-lessons-count"
              className="font-display font-extrabold text-3xl text-[#1F2A6B] tabular-nums"
            >
              {completedLessons.length} / 6
            </div>
            <p className="text-sm text-[#1B1B1F]/80">
              {completedLessons.length === 6
                ? lang === 'fr'
                  ? '✓ Les 6 leçons du marché sont validées !'
                  : '✓ All 6 market lessons completed!'
                : lang === 'fr'
                ? 'Complétez les 6 leçons et leurs quiz.'
                : 'Complete all 6 lessons and their quizzes.'}
            </p>
          </div>

          <div className="bg-[#FFF6E5] border-2 border-[#2E7D4F] rounded-2xl p-4 flex flex-col justify-between gap-2">
            <div className="text-sm font-bold text-[#2E7D4F]">
              {lang === 'fr' ? 'Votre Bourse SimWallet' : 'Your SimWallet Purse'}
            </div>
            <SatsPurseJar balanceSats={balanceSats} lang={lang} />
          </div>

          <div className="bg-[#FFF6E5] border-2 border-[#D9582B] rounded-2xl p-4 space-y-1">
            <div className="text-sm font-bold text-[#D9582B]">
              {lang === 'fr' ? 'Votre étal actif' : 'Your active stall'}
            </div>
            <div className="font-display font-extrabold text-2xl text-[#1B1B1F]">
              {stall.name[lang]}
            </div>
            <p className="text-sm text-[#1B1B1F]/80">{stall.vendorTitle[lang]}</p>
          </div>
        </div>
      </section>

      {/* Market Street Progress Map (6 Stall Nodes: locked, unlocked, completed, 1-3 stars) */}
      <section className="bg-[#FFFDF9] border-2 border-[#1F2A6B] rounded-2xl p-5 sm:p-6">
        <MarketStreetMap
          lang={lang}
          completedLessons={completedLessons}
          quizScores={quizScores}
          hintsUsedByLesson={hintsUsedByLesson}
          onSelectLesson={onStartLesson}
          onOpenLessonCard={onOpenLessonCard}
        />
      </section>

      {/* Mastered Glossary Words */}
      <section className="bg-[#FFFDF9] border-2 border-[#1F2A6B] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-xl text-[#1F2A6B]">
              {lang === 'fr'
                ? 'Lexique du Marché Éclair (Mots simples)'
                : 'Marché Éclair Glossary (Plain words)'}
            </h2>
            <p className="text-[17px] text-[#1B1B1F]">
              {lang === 'fr'
                ? 'Tous les mots techniques expliqués sans jargon.'
                : 'Every technical term explained without jargon.'}
            </p>
          </div>
          <LazyStallIllustration
            stallId={selectedStall}
            lang={lang}
            className="w-36 h-20 shrink-0"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allTerms.map((item) => {
            const isSeen = seenTerms.includes(item.key);
            return (
              <div
                key={item.key}
                className="bg-[#FFF6E5] border-2 border-[#1F2A6B]/30 rounded-2xl p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-lg text-[#1F2A6B]">
                    {item.term[lang]}
                  </h3>
                  {isSeen && (
                    <span className="text-xs font-bold text-[#2E7D4F]">
                      {lang === 'fr' ? '✓ Vu en leçon' : '✓ Seen in lesson'}
                    </span>
                  )}
                </div>
                <p className="text-[17px] text-[#1B1B1F]">{item.plainMeaning[lang]}</p>
                <p className="text-sm font-semibold text-[#D9582B]">
                  {item.marketAnalogy[lang]}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

