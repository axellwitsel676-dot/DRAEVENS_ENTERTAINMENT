import { Link } from 'react-router-dom';
import { ExternalLink, Shield, Sparkles, Users } from 'lucide-react';
import { Layout } from '../components/Layout';
import { DimensionalImage } from '../components/DimensionalImage';
import { KeepersSection } from '../components/KeepersSection';
import { HERO_GATE_IMAGE } from '../data/draevenData';
import { draevenConfig } from '../data/draevenConfig';
import { usePageMeta } from '../hooks/usePageMeta';
import { useSound } from '../audio/SoundContext';

export function GatePage() {
  usePageMeta(
    "PENDAFTARAN — THE GATE | DRAEVEN'S ENTERTAINMENT",
    'Pendaftaran resmi Trainee dan Staff / THE COVENANT DRAEVEN’S ENTERTAINMENT melalui Google Form.'
  );

  const { recruitment } = draevenConfig;
  const { playClick } = useSound();

  return (
    <Layout hideFooterKeepers>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
        {/* App Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-[#BFC8C1]/20 bg-[#0D1310] p-6 sm:p-10">
          <div className="absolute inset-0 opacity-35">
            <DimensionalImage
              src={HERO_GATE_IMAGE}
              alt="Gerbang pendaftaran DRAEVEN"
              className="h-full w-full"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#080B09] via-[#080B09]/85 to-[#080B09]/65" />
          </div>

          <div className="relative z-10 max-w-3xl space-y-4">
            <p className="text-xs font-mono tracking-[0.22em] text-[#2A7A53]">
              THE GATE · STATUS RECRUITMENT: {recruitment.status}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium tracking-wide text-[#E7ECE8]">
              PENDAFTARAN DRAEVEN’S
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#E7ECE8]/88">
              Pilih jalur pendaftaran yang sesuai melalui formulir Google Form resmi di bawah ini.
              DRAEVEN’S merupakan proyek agensi fan-made K-pop cover berbasis{' '}
              <strong className="font-medium text-[#E7ECE8]">RVN (Real Voice Note)</strong>, bukan
              agensi industri idol nyata.
            </p>
          </div>
        </section>

        {/* Two Official Google Form Pathways */}
        <section
          aria-label="Jalur Pendaftaran Resmi"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch"
        >
          {/* Card 1: Trainee Form */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#2A7A53]/65 bg-gradient-to-b from-[#10251B]/70 to-[#0D1310] p-7 sm:p-9">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-mono tracking-[0.18em] text-[#2A7A53]">
                  JALUR 01 · PERFORMER / TALENT
                </span>
                <Sparkles className="h-5 w-5 text-[#2A7A53]" aria-hidden="true" />
              </div>

              <h2 className="mt-3 font-serif text-3xl font-medium text-[#E7ECE8]">
                TRAINEE (THE DISCOVERED)
              </h2>

              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#E7ECE8]/85">
                Ditujukan bagi calon anggota / talent yang ingin bergabung dalam proyek K-pop cover
                RVN (vokal, rap, maupun performa), mengikuti misi trainee, hingga berkesempatan debut
                dalam unit resmi DRAEVEN’S.
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-[#BFC8C1]/15 pt-5 text-xs sm:text-sm text-[#BFC8C1]">
                <li>• Mengisi data diri serta akun RVN melalui Google Form resmi Trainee.</li>
                <li>• Menyiapkan sampel suara / cover sesuai instruksi di dalam formulir.</li>
                <li>• Proses seleksi mengikuti alur 3 tahap DRAEVEN’S.</li>
              </ul>
            </div>

            <div className="mt-8 pt-4">
              <a
                href={recruitment.traineeFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#2A7A53] bg-[#1D563A] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#E7ECE8] transition-colors hover:bg-[#2A7A53]"
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>DAFTAR TRAINEE (GOOGLE FORM)</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>

          {/* Card 2: Staff / Covenant Form */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#BFC8C1]/20 bg-[#0D1310] p-7 sm:p-9">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-mono tracking-[0.18em] text-[#BFC8C1]">
                  JALUR 02 · MANAJEMEN &amp; KREATIF
                </span>
                <Shield className="h-5 w-5 text-[#BFC8C1]" aria-hidden="true" />
              </div>

              <h2 className="mt-3 font-serif text-3xl font-medium text-[#E7ECE8]">
                STAFF / THE COVENANT
              </h2>

              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#E7ECE8]/85">
                Ditujukan bagi calon pengelola dan tim inti di balik layar yang membantu mengatur
                kegiatan agensi, evaluasi trainee, dokumentasi lore, desain/editing, serta koordinasi
                komunitas.
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-[#BFC8C1]/15 pt-5 text-xs sm:text-sm text-[#BFC8C1]">
                <li>• Mengisi formulir aplikasi Staff / THE COVENANT melalui Google Form resmi.</li>
                <li>• Memilih bidang kontribusi yang paling sesuai dengan keahlian dan waktu luang.</li>
                <li>• Koordinasi lanjutan dilakukan langsung oleh tim pengelola resmi.</li>
              </ul>
            </div>

            <div className="mt-8 pt-4">
              <a
                href={recruitment.staffFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#BFC8C1]/35 bg-[#080B09] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#E7ECE8] transition-colors hover:border-[#2A7A53] hover:bg-[#10251B]"
              >
                <Shield className="h-4 w-4 text-[#2A7A53]" aria-hidden="true" />
                <span>DAFTAR STAFF / COVENANT (GOOGLE FORM)</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>
        </section>

        {/* Requirements & 3-Stage Process Panel */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl border border-[#BFC8C1]/15 bg-[#0D1310] p-6 sm:p-8">
            <p className="text-xs font-mono tracking-[0.2em] text-[#2A7A53]">
              PERSYARATAN UMUM
            </p>
            <h2 className="mt-1 font-serif text-2xl font-medium text-[#E7ECE8]">
              Sebelum Mengisi Formulir
            </h2>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#BFC8C1]/90">
              {recruitment.requirements.map((req, idx) => (
                <li
                  key={idx}
                  className="border-t border-[#BFC8C1]/10 pt-3 first:border-t-0 first:pt-0"
                >
                  {req}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#BFC8C1]/15 bg-[#0D1310] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-mono tracking-[0.2em] text-[#2A7A53]">
                ALUR SELEKSI · 3 TAHAP
              </p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-[#E7ECE8]">
                Tahapan Setelah Mendaftar
              </h2>
              <ol className="mt-5 space-y-3 text-sm leading-relaxed text-[#BFC8C1]/90">
                {recruitment.selectionStages.map((stage, idx) => (
                  <li
                    key={idx}
                    className="border-t border-[#BFC8C1]/10 pt-3 first:border-t-0 first:pt-0"
                  >
                    {stage}
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 border-t border-[#BFC8C1]/12 pt-4 flex items-center justify-between gap-4">
              <span className="text-xs text-[#7E8982]">Ingin memahami istilah agensi?</span>
              <Link
                to="/lore?tab=terms"
                className="text-xs font-medium tracking-wider text-[#E7ECE8] hover:text-[#2A7A53]"
              >
                Buka Kamus Istilah →
              </Link>
            </div>
          </div>
        </section>
      </div>

      <KeepersSection id="contact" />
    </Layout>
  );
}
