# 📊 StockRadar — 주식 모니터링 대시보드
### 코딩 몰라도 되는 완전 설치 가이드

---

## 🗂️ 전체 폴더 구조
```
stockradar/
├── backend/          ← Python 서버 (데이터 처리)
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── Procfile
│   ├── routers/
│   │   ├── stocks.py
│   │   ├── news.py
│   │   ├── options.py
│   │   └── alerts.py
│   └── services/
│       ├── database.py
│       ├── stock_service.py
│       ├── options_service.py
│       └── news_service.py
└── frontend/         ← React 화면 (웹 UI)
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── App.jsx
        ├── pages/
        │   ├── Dashboard.jsx
        │   ├── StockDetail.jsx
        │   └── AlertsPage.jsx
        └── components/
            ├── StockCard.jsx
            ├── PriceChart.jsx
            ├── TechnicalPanel.jsx
            ├── OptionsPanel.jsx
            ├── NewsCard.jsx
            └── AddModal.jsx
```

---

## ✅ 사전 준비 (최초 1회)

### 1단계 — Python 설치
1. https://www.python.org/downloads 접속
2. **Python 3.11** 다운로드 후 설치
3. 설치 시 **"Add Python to PATH"** 반드시 체크 ✔️
4. 확인: 터미널(명령 프롬프트)에서 `python --version` 입력 → `Python 3.11.x` 출력

### 2단계 — Node.js 설치
1. https://nodejs.org 접속
2. **LTS 버전** 다운로드 후 설치
3. 확인: `node --version` 입력 → `v20.x.x` 출력

### 3단계 — Claude API 키 발급
1. https://console.anthropic.com 접속 → 구글로 회원가입
2. 왼쪽 메뉴 **"API Keys"** → **"Create Key"** 클릭
3. 키 복사해서 메모장에 저장 (잊어버리면 재발급 가능)

### 4단계 — 터미널(명령 프롬프트) 여는 법
- **Windows**: 시작버튼 → `cmd` 검색 → 명령 프롬프트 실행
- **Mac**: `Cmd+Space` → `Terminal` 검색 → 실행

---

## 🚀 로컬 실행 (내 컴퓨터에서)

### ── STEP 1: 백엔드 설치 ──

```bash
# 1. 폴더 이동 (파일을 저장한 위치로)
cd stockradar/backend

# 2. 가상환경 만들기 (한 번만)
python -m venv venv

# 3. 가상환경 활성화
#    Windows:
venv\Scripts\activate
#    Mac/Linux:
source venv/bin/activate

# 터미널 앞에 (venv) 표시되면 성공!

# 4. 패키지 설치 (2~5분 소요)
pip install -r requirements.txt
```

### ── STEP 2: 환경변수 설정 ──

```bash
# .env 파일 만들기
#    Windows:
copy .env.example .env
#    Mac/Linux:
cp .env.example .env
```

**.env 파일을 메모장으로 열어서 수정:**
```
ANTHROPIC_API_KEY=sk-ant-여기에_복사한_API_키_붙여넣기
DB_PATH=stock_dashboard.db
PORT=8000
```

### ── STEP 3: 백엔드 서버 실행 ──

```bash
python main.py
```

**✅ 성공 메시지:**
```
✅ DB 초기화 완료
🚀 StockRadar 서버 시작!
📖 API 문서: http://localhost:8000/docs
INFO: Uvicorn running on http://0.0.0.0:8000
```

→ 이 터미널 창은 **닫지 말고** 그대로 두세요!

### ── STEP 4: 프론트엔드 설치 & 실행 ──

**새 터미널 창을 열고:**

```bash
# 폴더 이동
cd stockradar/frontend

# 패키지 설치 (1~2분)
npm install

# 실행
npm run dev
```

**✅ 성공 메시지:**
```
  VITE v5.x.x  ready in 500 ms
  ➜  Local:   http://localhost:5173/
```

### ── STEP 5: 브라우저에서 확인 ──

**http://localhost:5173** 접속!

대시보드가 보이면 성공입니다 🎉

---

## 🌐 무료 배포 (인터넷에서 접속 가능하게)

> 배포하면 어디서든 URL로 접속할 수 있습니다

### ── PART A: GitHub에 코드 올리기 ──

1. https://github.com 회원가입
2. 우측 상단 **"New repository"** 클릭
3. Repository name: `stockradar` → **"Create repository"** 클릭
4. 터미널에서:

```bash
cd stockradar

git init
git add .
git commit -m "첫 커밋"
git branch -M main
git remote add origin https://github.com/내아이디/stockradar.git
git push -u origin main
```

### ── PART B: Railway로 백엔드 배포 ──

1. https://railway.app 접속 → **"GitHub으로 로그인"**
2. **"New Project"** → **"Deploy from GitHub repo"**
3. `stockradar` 저장소 선택
4. **Settings** 탭 → **Root Directory**: `backend` 입력
5. **Variables** 탭 → **"Add Variable"** 클릭:
   ```
   ANTHROPIC_API_KEY = sk-ant-복사한키
   DB_PATH           = /app/stock_dashboard.db
   ```
6. 자동 빌드 시작 (3~5분)
7. **Settings** → **Domains** → URL 복사
   예: `https://stockradar-backend.railway.app`

### ── PART C: Vercel로 프론트엔드 배포 ──

1. https://vercel.com 접속 → **"GitHub으로 로그인"**
2. **"New Project"** → `stockradar` 저장소 선택
3. **Root Directory**: `frontend` 입력
4. **Environment Variables** → **"Add"**:
   ```
   Name:  VITE_API_URL
   Value: https://stockradar-backend.railway.app/api
   ```
   (위 Railway URL로 교체)
5. **"Deploy"** 클릭
6. 완료되면 URL 발급: `https://stockradar.vercel.app`

**🎉 이 URL을 공유하면 누구나 접속 가능!**

---

## 💰 비용 정리

| 항목 | 비용 |
|------|------|
| yfinance (미국 주가) | 완전 무료 |
| pykrx (한국 주가) | 완전 무료 |
| Google News RSS | 완전 무료 |
| Railway 백엔드 | 월 500시간 무료 |
| Vercel 프론트엔드 | 완전 무료 |
| SQLite DB | 완전 무료 |
| Claude API 번역 | **클릭당 약 ₩1** (버튼 클릭 시에만) |

> 뉴스 번역 버튼을 하루 10번 클릭해도 한 달 **₩300** 미만

---

## 🔧 자주 묻는 질문

### Q. `ModuleNotFoundError` 에러가 나요
```bash
pip install -r requirements.txt
```
가상환경이 활성화(venv 표시)된 상태에서 다시 실행

### Q. 한국 주식 데이터가 안 나와요
- pykrx는 장 마감 후 업데이트됨 (오후 4시 이후)
- 주말/공휴일은 가장 최근 거래일 데이터 표시

### Q. 차트가 안 보여요
- 백엔드 서버가 실행 중인지 확인: http://localhost:8000 접속
- 브라우저 개발자도구(F12) → Console 탭에서 에러 확인

### Q. Railway 무료 한도가 초과돼요
- 월 500시간 = 하루 약 16시간
- 사용 안 할 때 **Pause** 기능으로 절약 가능
- 또는 Render.com (무료 750시간/월) 대안 사용

### Q. API 문서를 보고 싶어요
백엔드 실행 중일 때: http://localhost:8000/docs
모든 API를 직접 테스트해볼 수 있습니다

---

## 📞 오류 발생 시 확인 사항
1. 백엔드 터미널의 빨간 에러 메시지 전체
2. 운영체제 (Windows 10/11 / Mac)
3. `python --version` 출력값
4. `node --version` 출력값
