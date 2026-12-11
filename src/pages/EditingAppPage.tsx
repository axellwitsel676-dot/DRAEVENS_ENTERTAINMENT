import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Film, Image as ImageIcon, Layers, Type } from 'lucide-react';
import { Layout } from '../components/Layout';
import { EditingCoverBuilder } from '../components/EditingCoverBuilder';
import { CclEditorStudio } from '../components/CclEditorStudio';
import { MvlThumbnailStudio } from '../components/MvlThumbnailStudio';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSound } from '../audio/SoundContext';

export type EditingTab = 'hub' | 'cover' | 'ccl' | 'mvl';

interface EditingModuleCard {
  id: Exclude<EditingTab, 'hub'>;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  icon: typeof Film;
}

const EDITING_MODULES: EditingModuleCard[] = [
  {
    id: 'cover',
    code: '01 · OVERLAY COVER',
    title: 'Editing Cover Video RVN',
    subtitle: 'Bingkai Face Claim + Area MV Transparan',
    description:
      'Template overlay beresolusi tinggi dengan kotak kanan transparan murni agar video MV bisa langsung ditempel saat mengedit di APK.',
    features: ['4 gaya desain (HUD, Thumbnail, Cinema, Polaroid)', '5 rasio (16:9 s.d 9:16) & font judul', 'Area MV transparan + lirik kosong + WM'],
    icon: Film,
  },
  {
    id: 'ccl',
    code: '02 · COLOR CODED LYRICS',
    title: 'Edit CCL (Thumbnail & Kosongan)',
    subtitle: 'Line Distribution 1–24 Member',
    description:
      'Buat Gambar 1 (Thumbnail judul & font impor) serta Gambar 2 (Frame kosongan lirik dengan sorotan warna/B&W dan gradasi dominan).',
    features: ['Full-bleed 1–24 foto member', 'Edit warna foto & Ketajaman HD', 'Impor font (.ttf/.otf) + WM permanen'],
    icon: Type,
  },
  {
    id: 'mvl',
    code: '03 · POSTER & THUMBNAIL MVL',
    title: 'Edit Thumbnail MVL',
    subtitle: 'Kolase Gelap, Filmstrip 35mm & Lipatan Pojok',
    description:
      'Studio desain poster & thumbnail MVL bergaya editorial dengan foto face claim menyatu halus, judul bertingkat, kapsul banner, dan efek lipatan sudut.',
    features: ['Lipatan pojok 3D kanan atas', 'Filmstrip analog & teks tulisan tangan', 'Impor font sendiri + ekspor PNG 1920×1080'],
    icon: ImageIcon,
  },
];

export function EditingAppPage({ defaultTab }: { defaultTab?: Exclude<EditingTab, 'hub'> }) {
  usePageMeta(
    "EDITING APP — DRAEVEN'S ENTERTAINMENT",
    'Suite terpisah untuk Editing Cover RVN, Edit CCL (1–24 Member), dan Edit Thumbnail MVL resmi DRAEVEN’S ENTERTAINMENT.'
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const { playNav, playClick } = useSound();

  const resolveTab = (): EditingTab => {
    const param = searchParams.get('tab');
    if (param === 'cover' || param === 'ccl' || param === 'mvl') return param;
    if (defaultTab) return defaultTab;
    return 'hub';
  };

  const [activeTab, setActiveTab] = useState<EditingTab>(resolveTab);

  useEffect(() => {
    const param = searchParams.get('tab');
    if (param === 'cover' || param === 'ccl' || param === 'mvl') {
      setActiveTab(param);
    } else if (defaultTab) {
      setActiveTab(defaultTab);
    } else {
      setActiveTab('hub');
    }
  }, [searchParams, defaultTab]);

  const openModule = (tab: EditingTab) => {
    playNav();
    setActiveTab(tab);
    if (tab === 'hub') {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ tab }, { replace: true });
    }
  };

  const activeMeta = EDITING_MODULES.find((m) => m.id === activeTab);

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
        {/* TOP WORKSPACE HEADER */}
        <section className="rounded-2xl border border-[#BFC8C1]/18 bg-[#0B110E] p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono tracking-[0.22em] text-[#2A7A53]">
                EDITING APP · CREATIVE SUITE TERPISAH
              </p>
              <h1 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#E7ECE8]">
                {activeMeta ? activeMeta.title : 'STUDIO EDITING DRAEVEN’S'}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#BFC8C1]/85">
                {activeMeta
                  ? activeMeta.description
                  : 'Setiap alat editing dipisahkan dalam ruang kerjanya masing-masing agar lebih rapi dan tidak tercampur. Pilih satu studio di bawah ini untuk mulai mengedit.'}
              </p>
            </div>

            {activeTab !== 'hub' && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  openModule('hub');
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#BFC8C1]/25 bg-[#080B09] px-4 py-2 text-xs font-medium tracking-[0.12em] text-[#E7ECE8] hover:border-[#2A7A53] whitespace-nowrap self-start"
              >
                <ArrowLeft className="h-4 w-4 text-[#2A7A53]" aria-hidden="true" />
                <span>MENU EDITING APP</span>
              </button>
            )}
          </div>

          {/* Separated Quick Switcher Tabs */}
          <div
            role="tablist"
            aria-label="Pilih Menu Studio Editing"
            className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-2 rounded-xl border border-[#BFC8C1]/15 bg-[#080B09] p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'hub'}
              onClick={() => openModule('hub')}
              className={`flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium tracking-[0.1em] transition-colors whitespace-nowrap ${
                activeTab === 'hub'
                  ? 'border border-[#2A7A53]/80 bg-[#10251B] text-[#E7ECE8]'
                  : 'border border-transparent text-[#BFC8C1]/75 hover:text-[#E7ECE8]'
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-[#2A7A53]" aria-hidden="true" />
              <span>SEMUA MENU</span>
            </button>

            {EDITING_MODULES.map((mod) => {
              const Icon = mod.icon;
              const isSelected = activeTab === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => openModule(mod.id)}
                  className={`flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium tracking-[0.08em] transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'border border-[#2A7A53]/80 bg-[#10251B] text-[#E7ECE8]'
                      : 'border border-transparent text-[#BFC8C1]/75 hover:text-[#E7ECE8]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isSelected ? 'text-[#6EE7B7]' : 'text-[#2A7A53]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {mod.id === 'cover'
                      ? 'EDITING COVER'
                      : mod.id === 'ccl'
                      ? 'EDIT CCL'
                      : 'THUMBNAIL MVL'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* SEPARATED WORKSPACE BODY */}
        {activeTab === 'hub' && (
          <section
            aria-label="Daftar Menu Editing Terpisah"
            className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch"
          >
            {EDITING_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <article
                  key={mod.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#BFC8C1]/18 bg-[#0D1310] p-6 sm:p-7 transition-colors hover:border-[#2A7A53]/75"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono tracking-[0.18em] text-[#6EE7B7]">
                        {mod.code}
                      </span>
                      <Icon className="h-5 w-5 text-[#2A7A53]" aria-hidden="true" />
                    </div>

                    <h2 className="mt-3 font-serif text-2xl sm:text-3xl font-medium text-[#E7ECE8]">
                      {mod.title}
                    </h2>
                    <p className="mt-1 text-xs font-mono text-[#7E8982]">{mod.subtitle}</p>
                    <p className="mt-3 text-sm leading-relaxed text-[#BFC8C1]/85">
                      {mod.description}
                    </p>

                    <ul className="mt-5 space-y-2 border-t border-[#BFC8C1]/10 pt-4 text-xs text-[#BFC8C1]/80">
                      {mod.features.map((feat, i) => (
                        <li key={i}>• {feat}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 pt-2">
                    <button
                      type="button"
                      onClick={() => openModule(mod.id)}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#2A7A53] bg-[#1D563A] px-5 py-3 text-xs font-medium tracking-[0.14em] text-[#E7ECE8] hover:bg-[#2A7A53]"
                    >
                      <span>BUKA STUDIO INI</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {activeTab === 'cover' && (
          <section aria-label="Studio Editing Cover">
            <EditingCoverBuilder />
          </section>
        )}

        {activeTab === 'ccl' && (
          <section aria-label="Studio Edit CCL">
            <CclEditorStudio />
          </section>
        )}

        {activeTab === 'mvl' && (
          <section aria-label="Studio Edit Thumbnail MVL">
            <MvlThumbnailStudio />
          </section>
        )}
      </div>
    </Layout>
  );
}
