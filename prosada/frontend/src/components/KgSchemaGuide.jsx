import { useMemo, useState } from "react";
import { Compass, Info, ArrowRight } from "lucide-react";
import Card from "./Card";

const MODES = [
  { id: "all", label: "Semua Hubungan" },
  { id: "factual", label: "Hubungan Dasar Inovasi" },
  { id: "weighted", label: "Ciri Dominan Profil" },
  { id: "multihop", label: "Contoh Alur Penelusuran" },
];

const NODE_DETAILS = {
  inovasi: {
    badge: "Titik Pusat Graf",
    title: "Inovasi Daerah",
    desc: "Menjadi pusat seluruh relasi data. Setiap inovasi menyimpan judul, skor kematangan, tanggal input, dan tanggal penerapan, lalu terhubung ke OPD pengelola, daerah, jenis, bentuk, tahapan, urusan, serta pilar Asta Cipta.",
    example: "Contoh: POP SURGA (Skor Kematangan 85,0) dikelola Dinas Kesehatan UPT. RSK Sumberglagah Mojokerto di Kabupaten Mojokerto, dengan urusan utama Kesehatan dan irisan Pekerjaan Umum dan Penataan Ruang.",
  },
  daerah: {
    badge: "Wilayah Administratif",
    title: "Daerah (Kabupaten/Kota & Provinsi)",
    desc: "Memuat 35 pemerintah kabupaten/kota serta 1 Pemerintah Provinsi Jawa Timur. Setiap kabupaten/kota terhubung ke kelompok Profil Ekosistem Wilayahnya masing-masing melalui relasi TERMASUK_PROFIL_EKOSISTEM.",
    example: "Contoh: Kabupaten Madiun menaungi 59 inovasi dan terhubung ke Profil Ekosistem Wilayah 2 (Sedang).",
  },
  profil_eko: {
    badge: "Klaster Wilayah",
    title: "Profil Ekosistem Inovasi",
    desc: "Tiga kelompok kematangan ekosistem inovasi tingkat kabupaten/kota (Tinggi, Sedang, Rendah). Inovasi dari kabupaten/kota tidak disambungkan langsung ke sini, melainkan melalui node Daerah terlebih dahulu agar hierarki wilayah tetap terjaga.",
    example: "Kelompok: Ekosistem Wilayah 1 (Tinggi), Wilayah 2 (Sedang), dan Wilayah 3 (Rendah).",
  },
  profil_prov: {
    badge: "Klaster Unit Pemprov",
    title: "Profil Karakteristik Inovasi Provinsi",
    desc: "Tiga kelompok karakteristik khusus untuk inovasi milik perangkat daerah Pemerintah Provinsi Jawa Timur, dipisahkan dari klaster kabupaten/kota agar pola tingkat provinsi terbaca secara proporsional.",
    example: "Inovasi tingkat Pemprov terhubung langsung lewat relasi DICIRIKAN_PROFIL.",
  },
  opd: {
    badge: "Pengelola",
    title: "Admin OPD (Perangkat Daerah)",
    desc: "Dinas, badan, rumah sakit daerah, kecamatan, maupun puskesmas yang mengusulkan dan mengelola inovasi.",
    example: "Terhubung dari node Inovasi melalui panah DIKELOLA_OLEH.",
  },
  asta: {
    badge: "Prioritas Nasional",
    title: "Pilar Asta Cipta",
    desc: "Delapan agenda prioritas pembangunan nasional yang didukung oleh inovasi daerah. Hanya inovasi yang mencantumkan pilar terkait yang memiliki relasi BERPILAR.",
    example: "Memudahkan pemetaan kontribusi inovasi daerah terhadap agenda prioritas nasional.",
  },
  urusan: {
    badge: "Bidang Layanan",
    title: "Urusan Pemerintahan (Utama & Irisan)",
    desc: "Gabungan bidang urusan utama dan urusan irisan agar satu bidang (misalnya Kesehatan atau Pendidikan) hanya tercatat sebagai satu simpul tunggal. Perannya dibedakan lewat jenis panah: MENANGANI_URUSAN (utama) dan BERSINGGUNGAN_DENGAN (irisan).",
    example: "Desain dua panah pada satu simpul ini memungkinkan kueri lintas sektor sekaligus (utama + irisan).",
  },
  jenis: {
    badge: "Kategori",
    title: "Jenis Inovasi",
    desc: "Mengelompokkan pendekatan inovasi ke dalam tiga kategori utama: Digital, Non Digital, dan Teknologi.",
    example: "Terhubung dari Inovasi lewat BERJENIS dan dari Profil lewat bobot DOMINAN_JENIS.",
  },
  bentuk: {
    badge: "Format Layanan",
    title: "Bentuk Inovasi",
    desc: "Mengelompokkan bentuk penerapan inovasi menjadi tiga tipe: Pelayanan Publik, Tata Kelola Pemerintah Daerah, dan Inovasi Daerah Lainnya Sesuai Urusan.",
    example: "Terhubung dari Inovasi lewat BERBENTUK dan dari Profil lewat bobot DOMINAN_BENTUK.",
  },
  tahapan: {
    badge: "Status Kemajuan",
    title: "Tahapan Inovasi",
    desc: "Menunjukkan fase kematangan pelaksanaan inovasi saat ini: Inisiatif, Uji Coba, atau Penerapan.",
    example: "Terhubung dari Inovasi lewat BERADA_DI_TAHAPAN dan dari Profil lewat bobot DOMINAN_TAHAPAN.",
  },
};

function PillLabel({ x, y, text, active = true, accent = "#17324d", width }) {
  const w = width || Math.max(88, text.length * 6.5 + 14);
  return (
    <g opacity={active ? 1 : 0.22} style={{ transition: "opacity 0.2s ease" }}>
      <rect
        x={x - w / 2}
        y={y - 10}
        width={w}
        height={20}
        rx={99}
        fill="#ffffff"
        stroke="#dce7f1"
        strokeWidth="1"
      />
      <text
        x={x}
        y={y + 4}
        textAnchor="middle"
        fontSize="11"
        fontWeight="600"
        fill={accent}
      >
        {text}
      </text>
    </g>
  );
}

export default function KgSchemaGuide({ kg }) {
  const [mode, setMode] = useState("all");
  const [selectedNode, setSelectedNode] = useState(null);

  const counts = useMemo(() => {
    const nodeMap = {};
    (kg?.node || []).forEach((item) => {
      nodeMap[item.nama] = item.n;
    });
    const relMap = {};
    (kg?.relasi || []).forEach((item) => {
      relMap[item.nama] = item.n;
    });
    const weightedTotal =
      (relMap.DOMINAN_URUSAN || 0) +
      (relMap.DOMINAN_BENTUK || 0) +
      (relMap.DOMINAN_JENIS || 0) +
      (relMap.DOMINAN_TAHAPAN || 0);
    const factualTotal = (kg?.total_relasi || 0) - weightedTotal;

    return { nodeMap, relMap, weightedTotal, factualTotal };
  }, [kg]);

  const n = (key) => (counts.nodeMap[key] ?? 0).toLocaleString("id-ID");
  const r = (key) => (counts.relMap[key] ?? 0).toLocaleString("id-ID");

  const isNodeActive = (layers) => mode === "all" || layers.includes(mode);
  const isEdgeActive = (layers) => mode === "all" || layers.includes(mode);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setSelectedNode(null);
  };

  const activeModeInfo = useMemo(() => {
    if (mode === "all") {
      return {
        badge: "Gambaran Utuh",
        title: `${(kg?.total_node || 0).toLocaleString("id-ID")} Entitas & ${(kg?.total_relasi || 0).toLocaleString("id-ID")} Relasi Terhubung`,
        desc: "Setiap inovasi berada di tengah sebagai titik temu antara pengelola OPD, daerah, jenis, bentuk, tahapan, urusan pemerintahan, hingga pilar Asta Cipta.",
      };
    }
    if (mode === "factual") {
      return {
        badge: "Garis Tegas · Relasi Faktual",
        title: `${counts.factualTotal.toLocaleString("id-ID")} Hubungan Langsung Antar-Entitas`,
        desc: "Merekam fakta konkret setiap inovasi tanpa pembobotan: dikelola oleh OPD mana, berada di daerah mana, termasuk jenis/bentuk/tahapan apa, serta menangani atau bersinggungan dengan urusan apa.",
      };
    }
    if (mode === "weighted") {
      return {
        badge: "Garis Putus-Putus · Relasi Berbobot",
        title: `${counts.weightedTotal.toLocaleString("id-ID")} Relasi Ciri Dominan Profil Klaster`,
        desc: "Menghubungkan 3 Profil Ekosistem Wilayah dan 3 Profil Inovasi Provinsi ke kategori Urusan, Jenis, Bentuk, dan Tahapan beserta bobot persentase kemunculannya (ditampilkan di grafik lingkaran di bawah).",
      };
    }
    return {
      badge: "Jalur Penelusuran Multi-Langkah",
      title: "Contoh Menjawab Pertanyaan Kompleks dari Knowledge Graph",
      desc: "Graf memungkinkan sistem melompat dari kelompok profil wilayah ke daftar daerah, masuk ke seluruh inovasinya, lalu menyaring kategori Digital dan bidang Pendidikan secara berurutan.",
    };
  }, [mode, kg, counts]);

  const activeInfo = selectedNode ? NODE_DETAILS[selectedNode] : activeModeInfo;

  return (
    <Card className="mb-4">
      {/* Header + Mode Switcher */}
      <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="text-[#0e8fa8]" size={19} />
            <h2 className="text-[17px] font-extrabold text-[#113d64]">
              Cara Membaca Struktur Knowledge Graph
            </h2>
          </div>
          <p className="mt-0.5 text-sm text-[#6b7c8d]">
            Pilih lapisan hubungan atau klik salah satu kotak entitas pada skema untuk melihat arti dan contoh datanya.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter lapisan Knowledge Graph">
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeChange(m.id)}
                className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#113d64] text-white shadow-xs"
                    : "border border-[#cde0ed] bg-white text-[#17324d] hover:border-[#0e8fa8] hover:bg-[#f4f9fc]"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend strip */}
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-xl border border-[#e6eef5] bg-[#f8fbfd] px-3.5 py-2 text-xs text-[#486581]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#113d64]">
          Arah baca: <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] border border-[#dce7f1]">Asal ──[RELASI]──▶ Tujuan</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-5 bg-[#0e8fa8]" />
          Garis tegas: fakta langsung inovasi & daerah
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-[#d99a1c]" />
          Garis putus-putus: persentase ciri dominan profil
        </span>
      </div>

      {/* Interactive Ontology SVG */}
      <div className="w-full overflow-x-auto rounded-2xl border border-[#e3ebf3] bg-white p-2 sm:p-3">
        <svg
          viewBox="0 0 860 326"
          className="block h-auto w-full min-w-[700px] select-none"
          role="img"
          aria-label="Skema hubungan entitas Knowledge Graph JUSTINFO"
        >
          <defs>
            <marker id="kg-arr-fact" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0e8fa8" />
            </marker>
            <marker id="kg-arr-hop" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#1a7a6e" />
            </marker>
            <marker id="kg-arr-weight" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#d99a1c" />
            </marker>
          </defs>

          {/* --- EDGES --- */}
          {/* Daerah -> ProfilEkosistemInovasi */}
          <g opacity={isEdgeActive(["factual", "multihop"]) ? 1 : 0.16} style={{ transition: "opacity 0.2s ease" }}>
            <line
              x1="138" y1="126" x2="138" y2="66"
              stroke={mode === "multihop" ? "#1a7a6e" : "#0e8fa8"}
              strokeWidth={mode === "multihop" ? 2.4 : 1.8}
              markerEnd={mode === "multihop" ? "url(#kg-arr-hop)" : "url(#kg-arr-fact)"}
            />
            <PillLabel x={138} y={96} text={`TERMASUK_PROFIL (${r("TERMASUK_PROFIL_EKOSISTEM")})`} width={156} />
          </g>

          {/* Inovasi -> Daerah */}
          <g opacity={isEdgeActive(["factual", "multihop"]) ? 1 : 0.16} style={{ transition: "opacity 0.2s ease" }}>
            <line
              x1="342" y1="152" x2="232" y2="152"
              stroke={mode === "multihop" ? "#1a7a6e" : "#0e8fa8"}
              strokeWidth={mode === "multihop" ? 2.4 : 1.8}
              markerEnd={mode === "multihop" ? "url(#kg-arr-hop)" : "url(#kg-arr-fact)"}
            />
            <PillLabel x={286} y={152} text={`BERADA_DI (${r("BERADA_DI")})`} width={104} />
          </g>

          {/* Inovasi -> ProfilKarakteristikInovasi */}
          <g opacity={isEdgeActive(["factual"]) ? 1 : 0.16} style={{ transition: "opacity 0.2s ease" }}>
            <line
              x1="350" y1="188" x2="246" y2="256"
              stroke="#0e8fa8"
              strokeWidth="1.7"
              markerEnd="url(#kg-arr-fact)"
            />
            <PillLabel x={294} y={222} text={`DICIRIKAN_PROFIL (${r("DICIRIKAN_PROFIL")})`} width={144} />
          </g>

          {/* Inovasi -> AdminOPD */}
          <g opacity={isEdgeActive(["factual"]) ? 1 : 0.16} style={{ transition: "opacity 0.2s ease" }}>
            <line
              x1="422" y1="116" x2="422" y2="66"
              stroke="#0e8fa8"
              strokeWidth="1.7"
              markerEnd="url(#kg-arr-fact)"
            />
            <PillLabel x={422} y={91} text={`DIKELOLA_OLEH (${r("DIKELOLA_OLEH")})`} width={136} />
          </g>

          {/* Inovasi -> AstaCipta */}
          <g opacity={isEdgeActive(["factual"]) ? 1 : 0.16} style={{ transition: "opacity 0.2s ease" }}>
            <line
              x1="422" y1="188" x2="422" y2="246"
              stroke="#0e8fa8"
              strokeWidth="1.7"
              markerEnd="url(#kg-arr-fact)"
            />
            <PillLabel x={422} y={217} text={`BERPILAR (${r("BERPILAR")})`} width={106} />
          </g>

          {/* Inovasi -> Urusan */}
          <g opacity={isEdgeActive(["factual", "multihop"]) ? 1 : 0.16} style={{ transition: "opacity 0.2s ease" }}>
            <line
              x1="502" y1="130" x2="642" y2="50"
              stroke={mode === "multihop" ? "#1a7a6e" : "#0e8fa8"}
              strokeWidth={mode === "multihop" ? 2.4 : 1.8}
              markerEnd={mode === "multihop" ? "url(#kg-arr-hop)" : "url(#kg-arr-fact)"}
            />
            <PillLabel
              x={572}
              y={78}
              text={`MENANGANI (${r("MENANGANI_URUSAN")}) · IRISAN (${r("BERSINGGUNGAN_DENGAN")})`}
              width={196}
            />
          </g>

          {/* Inovasi -> Jenis */}
          <g opacity={isEdgeActive(["factual", "multihop"]) ? 1 : 0.16} style={{ transition: "opacity 0.2s ease" }}>
            <line
              x1="502" y1="145" x2="642" y2="120"
              stroke={mode === "multihop" ? "#1a7a6e" : "#0e8fa8"}
              strokeWidth={mode === "multihop" ? 2.4 : 1.8}
              markerEnd={mode === "multihop" ? "url(#kg-arr-hop)" : "url(#kg-arr-fact)"}
            />
            <PillLabel x={572} y={131} text={`BERJENIS (${r("BERJENIS")})`} width={104} />
          </g>

          {/* Inovasi -> BentukInovasi */}
          <g opacity={isEdgeActive(["factual"]) ? 1 : 0.16} style={{ transition: "opacity 0.2s ease" }}>
            <line
              x1="502" y1="160" x2="642" y2="196"
              stroke="#0e8fa8"
              strokeWidth="1.7"
              markerEnd="url(#kg-arr-fact)"
            />
            <PillLabel x={572} y={178} text={`BERBENTUK (${r("BERBENTUK")})`} width={114} />
          </g>

          {/* Inovasi -> Tahapan */}
          <g opacity={isEdgeActive(["factual"]) ? 1 : 0.16} style={{ transition: "opacity 0.2s ease" }}>
            <line
              x1="502" y1="176" x2="642" y2="270"
              stroke="#0e8fa8"
              strokeWidth="1.7"
              markerEnd="url(#kg-arr-fact)"
            />
            <PillLabel x={572} y={226} text={`BERADA_DI_TAHAPAN (${r("BERADA_DI_TAHAPAN")})`} width={156} />
          </g>

          {/* Weighted dashed paths */}
          <g opacity={isEdgeActive(["weighted"]) ? 1 : 0.14} style={{ transition: "opacity 0.2s ease" }}>
            <path
              d="M 255 24 Q 448 -6 642 28"
              fill="none"
              stroke="#d99a1c"
              strokeWidth={mode === "weighted" ? 2.4 : 1.8}
              strokeDasharray="6,4"
              markerEnd="url(#kg-arr-weight)"
            />
            <path
              d="M 255 288 Q 456 322 642 284"
              fill="none"
              stroke="#d99a1c"
              strokeWidth={mode === "weighted" ? 2.4 : 1.8}
              strokeDasharray="6,4"
              markerEnd="url(#kg-arr-weight)"
            />
            <PillLabel
              x={450}
              y={10}
              text={`DOMINAN_URUSAN · JENIS · BENTUK · TAHAPAN (${counts.weightedTotal} bobot)`}
              accent="#9a6700"
              width={326}
            />
            <PillLabel
              x={450}
              y={308}
              text="Menghubungkan Profil Ekosistem & Profil Provinsi ke 4 dimensi kanan (%)"
              accent="#9a6700"
              width={356}
            />
          </g>

          {/* --- NODES --- */}
          {/* ProfilEkosistemInovasi */}
          <g
            className="cursor-pointer"
            opacity={isNodeActive(["factual", "weighted", "multihop"]) ? 1 : 0.25}
            onClick={() => setSelectedNode("profil_eko")}
          >
            <rect
              x="20" y="18" width="236" height="46" rx="10"
              fill={selectedNode === "profil_eko" ? "#fff8eb" : "#ffffff"}
              stroke="#d99a1c"
              strokeWidth={selectedNode === "profil_eko" ? 2.6 : 1.8}
            />
            <text x="138" y="38" textAnchor="middle" fontSize="12" fontWeight="700" fill="#113d64">
              Profil Ekosistem Wilayah ({n("ProfilEkosistemInovasi")})
            </text>
            <text x="138" y="54" textAnchor="middle" fontSize="11" fill="#6b7c8d">
              Klaster Kab/Kota: Tinggi · Sedang · Rendah
            </text>
          </g>

          {/* Daerah */}
          <g
            className="cursor-pointer"
            opacity={isNodeActive(["factual", "multihop"]) ? 1 : 0.25}
            onClick={() => setSelectedNode("daerah")}
          >
            <rect
              x="48" y="126" width="180" height="52" rx="10"
              fill={selectedNode === "daerah" ? "#edf8f5" : "#ffffff"}
              stroke="#1a7a6e"
              strokeWidth={selectedNode === "daerah" ? 2.6 : 1.8}
            />
            <text x="138" y="149" textAnchor="middle" fontSize="13" fontWeight="700" fill="#113d64">
              Daerah ({n("Daerah")})
            </text>
            <text x="138" y="166" textAnchor="middle" fontSize="11" fill="#6b7c8d">
              35 Kab/Kota + 1 Provinsi Jatim
            </text>
          </g>

          {/* ProfilKarakteristikInovasi */}
          <g
            className="cursor-pointer"
            opacity={isNodeActive(["factual", "weighted"]) ? 1 : 0.25}
            onClick={() => setSelectedNode("profil_prov")}
          >
            <rect
              x="20" y="250" width="236" height="48" rx="10"
              fill={selectedNode === "profil_prov" ? "#fff8eb" : "#ffffff"}
              stroke="#d99a1c"
              strokeWidth={selectedNode === "profil_prov" ? 2.6 : 1.8}
            />
            <text x="138" y="271" textAnchor="middle" fontSize="12" fontWeight="700" fill="#113d64">
              Profil Inovasi Provinsi ({n("ProfilKarakteristikInovasi")})
            </text>
            <text x="138" y="287" textAnchor="middle" fontSize="11" fill="#6b7c8d">
              Khusus inovasi unit Pemprov Jatim
            </text>
          </g>

          {/* AdminOPD */}
          <g
            className="cursor-pointer"
            opacity={isNodeActive(["factual"]) ? 1 : 0.25}
            onClick={() => setSelectedNode("opd")}
          >
            <rect
              x="342" y="18" width="160" height="46" rx="10"
              fill={selectedNode === "opd" ? "#eef6fa" : "#ffffff"}
              stroke="#0e8fa8"
              strokeWidth={selectedNode === "opd" ? 2.6 : 1.7}
            />
            <text x="422" y="38" textAnchor="middle" fontSize="12" fontWeight="700" fill="#113d64">
              Admin OPD ({n("AdminOPD")})
            </text>
            <text x="422" y="54" textAnchor="middle" fontSize="11" fill="#6b7c8d">
              Perangkat daerah pengelola
            </text>
          </g>

          {/* Inovasi (HUB) */}
          <g
            className="cursor-pointer"
            opacity={isNodeActive(["factual", "multihop"]) ? 1 : 0.25}
            onClick={() => setSelectedNode("inovasi")}
          >
            <rect
              x="342" y="116" width="160" height="72" rx="12"
              fill={selectedNode === "inovasi" ? "#e8f2fb" : "#f4f8fc"}
              stroke="#113d64"
              strokeWidth={selectedNode === "inovasi" ? 3 : 2.4}
            />
            <text x="422" y="143" textAnchor="middle" fontSize="14" fontWeight="800" fill="#113d64">
              Inovasi ({n("Inovasi")})
            </text>
            <text x="422" y="161" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0e8fa8">
              Titik Pusat Graf
            </text>
            <text x="422" y="177" textAnchor="middle" fontSize="11" fill="#6b7c8d">
              Skor & atribut inovasi
            </text>
          </g>

          {/* AstaCipta */}
          <g
            className="cursor-pointer"
            opacity={isNodeActive(["factual"]) ? 1 : 0.25}
            onClick={() => setSelectedNode("asta")}
          >
            <rect
              x="342" y="250" width="160" height="48" rx="10"
              fill={selectedNode === "asta" ? "#eef6fa" : "#ffffff"}
              stroke="#0e8fa8"
              strokeWidth={selectedNode === "asta" ? 2.6 : 1.7}
            />
            <text x="422" y="271" textAnchor="middle" fontSize="12" fontWeight="700" fill="#113d64">
              Asta Cipta ({n("AstaCipta")})
            </text>
            <text x="422" y="287" textAnchor="middle" fontSize="11" fill="#6b7c8d">
              Pilar prioritas nasional
            </text>
          </g>

          {/* Urusan */}
          <g
            className="cursor-pointer"
            opacity={isNodeActive(["factual", "weighted", "multihop"]) ? 1 : 0.25}
            onClick={() => setSelectedNode("urusan")}
          >
            <rect
              x="644" y="18" width="196" height="48" rx="10"
              fill={selectedNode === "urusan" ? "#f4f1fc" : "#ffffff"}
              stroke="#7a5ac8"
              strokeWidth={selectedNode === "urusan" ? 2.6 : 1.8}
            />
            <text x="742" y="39" textAnchor="middle" fontSize="12" fontWeight="700" fill="#113d64">
              Urusan ({n("Urusan")})
            </text>
            <text x="742" y="55" textAnchor="middle" fontSize="11" fill="#6b7c8d">
              Utama & irisan pemerintahan
            </text>
          </g>

          {/* Jenis */}
          <g
            className="cursor-pointer"
            opacity={isNodeActive(["factual", "weighted", "multihop"]) ? 1 : 0.25}
            onClick={() => setSelectedNode("jenis")}
          >
            <rect
              x="644" y="96" width="196" height="46" rx="10"
              fill={selectedNode === "jenis" ? "#eef6fa" : "#ffffff"}
              stroke="#0e8fa8"
              strokeWidth={selectedNode === "jenis" ? 2.6 : 1.8}
            />
            <text x="742" y="116" textAnchor="middle" fontSize="12" fontWeight="700" fill="#113d64">
              Jenis ({n("Jenis")})
            </text>
            <text x="742" y="132" textAnchor="middle" fontSize="11" fill="#6b7c8d">
              Digital · Non Digital · Teknologi
            </text>
          </g>

          {/* BentukInovasi */}
          <g
            className="cursor-pointer"
            opacity={isNodeActive(["factual", "weighted"]) ? 1 : 0.25}
            onClick={() => setSelectedNode("bentuk")}
          >
            <rect
              x="644" y="172" width="196" height="46" rx="10"
              fill={selectedNode === "bentuk" ? "#edf8f5" : "#ffffff"}
              stroke="#1a7a6e"
              strokeWidth={selectedNode === "bentuk" ? 2.6 : 1.8}
            />
            <text x="742" y="192" textAnchor="middle" fontSize="12" fontWeight="700" fill="#113d64">
              Bentuk Inovasi ({n("BentukInovasi")})
            </text>
            <text x="742" y="208" textAnchor="middle" fontSize="11" fill="#6b7c8d">
              Pelayanan Publik · Tata Kelola · dll
            </text>
          </g>

          {/* Tahapan */}
          <g
            className="cursor-pointer"
            opacity={isNodeActive(["factual", "weighted"]) ? 1 : 0.25}
            onClick={() => setSelectedNode("tahapan")}
          >
            <rect
              x="644" y="248" width="196" height="48" rx="10"
              fill={selectedNode === "tahapan" ? "#f4f1fc" : "#ffffff"}
              stroke="#7a5ac8"
              strokeWidth={selectedNode === "tahapan" ? 2.6 : 1.8}
            />
            <text x="742" y="269" textAnchor="middle" fontSize="12" fontWeight="700" fill="#113d64">
              Tahapan ({n("Tahapan")})
            </text>
            <text x="742" y="285" textAnchor="middle" fontSize="11" fill="#6b7c8d">
              Inisiatif · Uji Coba · Penerapan
            </text>
          </g>
        </svg>
      </div>

      {/* Explanation Panel */}
      <div className="mt-3 rounded-2xl border border-[#dce8f2] bg-[#f7fafd] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Info className="shrink-0 text-[#0e8fa8]" size={17} />
            <span className="rounded-full bg-[#e6f3f7] px-2.5 py-0.5 text-[11px] font-bold text-[#0e8fa8]">
              {activeInfo.badge}
            </span>
            <h3 className="text-sm font-extrabold text-[#113d64]">{activeInfo.title}</h3>
          </div>
          {selectedNode && (
            <button
              type="button"
              onClick={() => setSelectedNode(null)}
              className="cursor-pointer text-xs font-semibold text-[#0e8fa8] hover:underline"
            >
              Tampilkan ringkasan lapisan
            </button>
          )}
        </div>

        <p className="mt-1.5 text-sm leading-relaxed text-[#334e68]">{activeInfo.desc}</p>

        {activeInfo.example && (
          <p className="mt-2 rounded-xl border border-[#e3ebf3] bg-white px-3 py-2 text-xs text-[#486581]">
            <strong className="text-[#113d64]">Contoh pada data:</strong> {activeInfo.example}
          </p>
        )}

        {!selectedNode && mode === "multihop" && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#d6ebe5] bg-white px-3 py-2.5 text-xs font-semibold text-[#17324d]">
            <span className="rounded-lg bg-[#fff7e6] px-2 py-1 text-[#9a6700]">Profil Wilayah 2 (Sedang)</span>
            <ArrowRight size={14} className="text-[#6b7c8d]" />
            <span className="rounded-lg bg-[#edf8f5] px-2 py-1 text-[#1a7a6e]">27 Daerah</span>
            <ArrowRight size={14} className="text-[#6b7c8d]" />
            <span className="rounded-lg bg-[#eef4fb] px-2 py-1 text-[#113d64]">383 Inovasi</span>
            <ArrowRight size={14} className="text-[#6b7c8d]" />
            <span className="rounded-lg bg-[#e6f6f9] px-2 py-1 text-[#0e8fa8]">120 Jenis Digital</span>
            <ArrowRight size={14} className="text-[#6b7c8d]" />
            <span className="rounded-lg bg-[#f3effc] px-2 py-1 text-[#7a5ac8]">97 Urusan Pendidikan</span>
          </div>
        )}
      </div>
    </Card>
  );
}
