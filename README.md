# PROSADA — JUSTINFO

### Platform Analitik Inovasi Daerah Jawa Timur Berbasis Clustering dan Knowledge Graph

PROSADA (dalam inisiatif JUSTINFO) merupakan platform analitik untuk mengolah, mengelompokkan, menghubungkan, dan menyajikan data inovasi daerah dari BRIDA Provinsi Jawa Timur. Proyek ini mengintegrasikan pipeline Data Science berbasis Python dan Jupyter Notebook dengan aplikasi web berbasis FastAPI dan React.

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React%2019-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Build-Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Groq](https://img.shields.io/badge/AI-Groq%20Cloud-F55036?logo=groq&logoColor=white)](https://groq.com/)

---

## Daftar Isi

- [Gambaran Proyek](#gambaran-proyek)
- [Ringkasan Data](#ringkasan-data)
- [Fitur Aplikasi](#fitur-aplikasi)
- [Struktur Repository](#struktur-repository)
- [Alur Data dan Metodologi](#alur-data-dan-metodologi)
- [Artefak Knowledge Graph](#artefak-knowledge-graph)
- [Arsitektur Aplikasi](#arsitektur-aplikasi)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [Endpoint API](#endpoint-api)
- [Pembaruan Data](#pembaruan-data)
- [Deployment](#deployment)
- [Kredit](#kredit)

## Gambaran Proyek

Repository ini terdiri atas dua bagian utama:

1. **`Prosada-Final/`** berisi dataset, notebook preprocessing, feature engineering, clustering, konstruksi Knowledge Graph, dan artefak hasil pemrosesan. Panduan teknis riset tersedia di [`Prosada-Final/README.md`](Prosada-Final/README.md).
2. **`prosada/`** berisi aplikasi web yang menyajikan hasil analisis melalui REST API FastAPI dan antarmuka React. Panduan instalasi dan deployment web tersedia di [`prosada/README.md`](prosada/README.md).

## Ringkasan Data

| Komponen | Jumlah |
|---|---:|
| Baris dataset sumber (`data_inovasi.xlsx`) | 679 |
| Inovasi setelah preprocessing (`kg_source_df.csv`) | 643 |
| Inovasi tingkat kabupaten/kota | 437 |
| Inovasi tingkat Provinsi Jawa Timur | 206 |
| Kabupaten/kota dengan data terpetakan | 35 |
| Node Knowledge Graph | 1.021 |
| Relasi Knowledge Graph | 5.530 |
| Entitas Admin OPD | 276 |

## Fitur Aplikasi

- **Dashboard:** menyajikan ringkasan jumlah inovasi, Admin OPD, rata-rata kematangan, tahapan penerapan, jenis, bentuk, dan hasil clustering.
- **Peta Wilayah:** menampilkan persebaran inovasi, skor kematangan, dan tingkat cluster pada 35 kabupaten/kota yang memiliki data terpetakan.
- **Profil Ekosistem:** menyajikan tiga profil ekosistem wilayah dan tiga profil karakteristik inovasi tingkat provinsi.
- **Knowledge Graph:** menampilkan statistik node, relasi, tipe entitas, serta hubungan antarentitas inovasi.
- **JUSTINFO AI Chatbot:** menyediakan tanya jawab mengenai data inovasi Jawa Timur dengan informasi pendukung berupa entitas, relasi, dan evidence Knowledge Graph.

## Struktur Repository

```text
JUSTINFO--main/
├── README.md
│
├── Prosada-Final/
│   ├── data_inovasi.xlsx
│   ├── Pipeline_Inovasi_Jawa_Timur_Clustering_to_Knowledge_Graph_Final.ipynb
│   ├── 02_Knowledge_Graph.ipynb
│   ├── 02_Knowledge_Graph_Graph_RAG_STEP5_FIXED.ipynb
│   ├── kg_source_df.csv
│   ├── knowledge_graph_nodes.csv
│   ├── knowledge_graph_edges.csv
│   ├── innovation_knowledge_graph.graphml
│   └── README.md
│
└── prosada/
    ├── backend/
    │   ├── core/
    │   ├── data/
    │   ├── routers/
    │   ├── schemas/
    │   ├── services/
    │   ├── main.py
    │   ├── requirements.txt
    │   ├── Procfile
    │   └── .env.example
    │
    ├── frontend/
    │   ├── src/
    │   │   ├── assets/
    │   │   ├── components/
    │   │   ├── hooks/
    │   │   ├── lib/
    │   │   ├── pages/
    │   │   └── services/
    │   ├── package.json
    │   ├── package-lock.json
    │   ├── vite.config.js
    │   └── .env.example
    │
    └── README.md
```

## Alur Data dan Metodologi

```mermaid
flowchart TD
    A[data_inovasi.xlsx] --> B[Preprocessing dan pemetaan wilayah]
    B --> C[Feature engineering dan clustering]
    C --> D[kg_source_df.csv]
    D --> E[Konstruksi Knowledge Graph]
    E --> F[knowledge_graph_nodes.csv]
    E --> G[knowledge_graph_edges.csv]
    E --> H[innovation_knowledge_graph.graphml]
    F --> I[FastAPI Backend]
    G --> I
    J[koordinat_wilayah.json] --> I
    I --> K[React Dashboard]
```

### 1. Preprocessing dan pemetaan wilayah

Notebook pipeline membaca `data_inovasi.xlsx`, memeriksa struktur data, membersihkan atribut, mengonversi nilai kematangan menjadi numerik, dan memproses atribut wilayah berdasarkan `Admin OPD`. Baris dengan nilai `Kematangan = 0` tidak disertakan dalam data hasil preprocessing. Tahap ini menghasilkan 643 data inovasi.

Dari data hasil pemrosesan, 437 inovasi terpetakan pada 35 kabupaten/kota dan 206 inovasi merupakan inovasi tingkat Provinsi Jawa Timur.

### 2. Feature engineering dan clustering

Pada unit kabupaten/kota, data inovasi diagregasikan menjadi 35 observasi wilayah. Fitur yang digunakan meliputi jumlah inovasi, rata-rata kematangan, proporsi digital, keberagaman urusan, proporsi penerapan, dan proporsi teknologi.

Beberapa skenario fitur dan metode clustering dievaluasi, yaitu K-Means, K-Medoids, dan Fuzzy C-Means. Model akhir clustering wilayah menggunakan **K-Means dengan K = 3**, dengan distribusi 5 wilayah berkategori Tinggi, 27 Sedang, dan 3 Rendah.

Inovasi tingkat provinsi dikelompokkan secara terpisah menggunakan **K-Medoids dengan K = 3**, dengan distribusi 58 inovasi Tinggi, 59 Sedang, dan 89 Rendah. Label Tinggi, Sedang, dan Rendah ditentukan berdasarkan urutan rata-rata kematangan pada setiap cluster.

### 3. Konstruksi Knowledge Graph

Notebook konstruksi graf menggunakan `kg_source_df.csv` untuk membentuk graf berarah multi-relasi dengan NetworkX. Entitas utama meliputi Inovasi, Admin OPD, Daerah, Profil Ekosistem, Profil Karakteristik Provinsi, Jenis, Bentuk, Asta Cipta, Urusan, dan Tahapan.

Relasi graf mencakup hubungan faktual seperti `DIKELOLA_OLEH`, `BERADA_DI`, `BERJENIS`, `BERBENTUK`, `MENANGANI_URUSAN`, dan `BERPILAR`, serta relasi agregatif berbobot seperti `DOMINAN_JENIS`, `DOMINAN_BENTUK`, `DOMINAN_URUSAN`, dan `DOMINAN_TAHAPAN`.

## Artefak Knowledge Graph

| Berkas | Deskripsi |
|---|---|
| `kg_source_df.csv` | Data inovasi hasil preprocessing dan clustering (643 baris) |
| `knowledge_graph_nodes.csv` | Node Knowledge Graph beserta atribut entitas (1.021 node) |
| `knowledge_graph_edges.csv` | Relasi antar-node beserta atribut relasi (5.530 relasi) |
| `innovation_knowledge_graph.graphml` | Representasi graf untuk eksplorasi menggunakan Gephi, Cytoscape, atau perangkat yang mendukung GraphML |
| `koordinat_wilayah.json` | Koordinat wilayah untuk visualisasi peta pada aplikasi web |

Aplikasi web menggunakan `knowledge_graph_nodes.csv`, `knowledge_graph_edges.csv`, dan `koordinat_wilayah.json` sebagai sumber data dashboard.

## Arsitektur Aplikasi

### Backend

Backend dibangun menggunakan **FastAPI**, **Pandas**, **Pydantic Settings**, dan **HTTPX**. Backend memuat berkas CSV node, edge, dan koordinat wilayah ke memori menggunakan `@lru_cache` (tanpa server database Neo4j eksternal), kemudian menyediakan REST API untuk dashboard, visualisasi Knowledge Graph, dan chatbot.

### Frontend

Frontend dibangun menggunakan **React 19**, **Vite**, **Tailwind CSS**, **React Router**, **Leaflet/React-Leaflet**, **Recharts**, dan **Lucide React**. Halaman aplikasi mencakup dashboard, peta wilayah, profil, Knowledge Graph, dan AI Insight.

### AI Chatbot dan Explainable AI

Chatbot pada aplikasi produksi menggunakan pendekatan **Direct Knowledge Graph Context Injection** (tanpa Vector Database maupun embedding RAG konvensional). Backend menyusun konteks faktual dari Knowledge Graph (termasuk entitas daerah terdeteksi, hingga 20 inovasi teratas, dan konteks riwayat percakapan `history[-4:]`) lalu mengirimkannya ke Groq API jika `GROQ_API_KEY` tersedia, lengkap dengan aturan penolakan pertanyaan di luar cakupan (*abstention*). Jika API key tidak tersedia atau layanan gagal dipanggil, backend beralih ke fallback lokal deterministik berbasis Knowledge Graph. Respons chatbot menyertakan jawaban beserta komponen XAI (alur penalaran, entitas, relasi, dan evidence).

## Menjalankan Aplikasi

Jalankan backend dan frontend pada dua terminal terpisah.

### Prasyarat

- Python 3.10 atau lebih baru.
- Node.js 20.19 atau lebih baru, atau 22.12 atau lebih baru.
- npm.

### 1. Backend — FastAPI

**Windows PowerShell**

```powershell
cd prosada/backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

**Linux/macOS**

```bash
cd prosada/backend
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend tersedia pada:

- API: <http://localhost:8000/>
- Health check: <http://localhost:8000/health>
- Dokumentasi Swagger: <http://localhost:8000/docs>

### 2. Frontend — React + Vite

Buka terminal kedua dari direktori root repository.

**Windows PowerShell**

```powershell
cd prosada/frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

**Linux/macOS**

```bash
cd prosada/frontend
npm ci
cp .env.example .env
npm run dev
```

Aplikasi dapat diakses melalui <http://localhost:5173/>.

## Endpoint API

| Method | Endpoint | Fungsi |
|---|---|---|
| `GET` | `/` | Informasi dasar API |
| `GET` | `/health` | Status kesehatan server |
| `GET` | `/data/ringkasan` | Ringkasan statistik inovasi |
| `GET` | `/data/wilayah` | Data inovasi dan koordinat wilayah |
| `GET` | `/data/profil` | Profil ekosistem wilayah dan karakteristik inovasi provinsi |
| `GET` | `/data/kg` | Statistik node dan relasi Knowledge Graph |
| `GET` | `/ai/status` | Informasi konfigurasi AI dan Knowledge Graph |
| `POST` | `/ai/chat` | Chatbot multi-turn dengan informasi pendukung XAI |
| `POST` | `/ai/rag` | Endpoint kompatibilitas untuk layanan chatbot |

Contoh request `POST /ai/chat`:

```json
{
  "pertanyaan": "Bagaimana karakteristik inovasi pada Profil Ekosistem Wilayah 2?",
  "history": [
    {"role": "user", "content": "Jelaskan profil ekosistem wilayah."},
    {"role": "assistant", "content": "Terdapat tiga profil ekosistem wilayah."}
  ]
}
```

## Pembaruan Data

Untuk memperbarui data aplikasi setelah menjalankan pipeline dan notebook Knowledge Graph, salin artefak terbaru ke `prosada/backend/data/` dari root repository.

**Windows PowerShell**

```powershell
Copy-Item .\Prosada-Final\knowledge_graph_nodes.csv .\prosada\backend\data\knowledge_graph_nodes.csv -Force
Copy-Item .\Prosada-Final\knowledge_graph_edges.csv .\prosada\backend\data\knowledge_graph_edges.csv -Force
Copy-Item .\Prosada-Final\kg_source_df.csv .\prosada\backend\data\kg_source_df.csv -Force
```

**Linux/macOS**

```bash
cp Prosada-Final/knowledge_graph_nodes.csv prosada/backend/data/
cp Prosada-Final/knowledge_graph_edges.csv prosada/backend/data/
cp Prosada-Final/kg_source_df.csv prosada/backend/data/
```

Jika cakupan wilayah berubah, sesuaikan `prosada/backend/data/koordinat_wilayah.json` dengan hasil pemetaan terbaru.

## Deployment

Backend dan frontend dapat dideploy sebagai dua aplikasi terpisah.

### Backend — Railway atau Render

- Root directory: `prosada/backend`.
- Install command: `pip install -r requirements.txt`.
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`.
- Environment variables: `FRONTEND_URL`, `GROQ_API_KEY` (opsional), `GROQ_MODEL`, dan `DATA_DIR` (opsional).

### Frontend — Vercel

- Root directory: `prosada/frontend`.
- Framework preset: Vite.
- Build command: `npm run build`.
- Output directory: `dist`.
- Environment variable: `VITE_API_URL` berisi URL backend.

Tambahkan URL frontend production pada `FRONTEND_URL` backend agar komunikasi frontend dan backend diizinkan oleh konfigurasi CORS.

## Kredit

Dikembangkan oleh Tim **JUSTINFO** bekerja sama dengan **BRIDA Provinsi Jawa Timur**.
