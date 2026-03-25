@echo off
chcp 65001 > nul
echo.
echo ============================================
echo   StockRadar 배포 준비 스크립트
echo ============================================
echo.

REM Git 설치 확인
git --version > nul 2>&1
if errorlevel 1 (
    echo [오류] Git이 설치되지 않았습니다.
    echo 아래 주소에서 Git을 설치해 주세요:
    echo https://git-scm.com/download/win
    pause
    exit /b 1
)

echo [1/4] Git 초기화 중...
cd /d "%~dp0"
git init
git add .
git commit -m "StockRadar 첫 배포" --allow-empty

echo.
echo [2/4] 완료!
echo.
echo ============================================
echo  다음 단계를 따라하세요:
echo ============================================
echo.
echo 1. https://github.com 접속 → 로그인
echo    "New repository" → 이름: stockradar
echo    "Create repository" 클릭
echo.
echo 2. 아래 명령어 실행 (내 GitHub 주소로 교체):
echo    git remote add origin https://github.com/[내아이디]/stockradar.git
echo    git branch -M main
echo    git push -u origin main
echo.
echo 3. https://railway.app 접속 → GitHub 로그인
echo    "New Project" → "Deploy from GitHub repo"
echo    stockradar 선택 → Root Directory: backend
echo    Variables 탭 → ANTHROPIC_API_KEY 입력
echo.
echo 4. https://vercel.com 접속 → GitHub 로그인
echo    "New Project" → stockradar 선택
echo    Root Directory: frontend
echo    Environment Variables → VITE_API_URL = Railway URL + /api
echo.
echo ============================================
pause
