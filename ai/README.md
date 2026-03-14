# AI Services

`ai`는 STT와 뉴스 기능을 하나의 FastAPI 앱으로 묶은 패키지입니다.

## 구조

- `main.py`: 통합 실행 엔트리포인트
- `app.py`: 공용 FastAPI app factory
- `env.py`: `ai/.env` 로드와 공용 경로 해석
- `Dockerfile`: 통합 AI 서비스 컨테이너 빌드 파일
- `requirements.txt`: AI 서비스 공용 의존성
- `stt/`: 음성/영상 전사 기능
- `news/`: 뉴스 수집/요약 기능

런타임 생성물:

- `stt/uploads/`, `stt/output/`, `news/stock_news_cache.db` 는 실행 중 생성되며 git 추적 대상이 아닙니다.

## 실행

```powershell
pip install -r ai/requirements.txt
Copy-Item ai/.env.example ai/.env
python -m uvicorn ai.main:app --reload
```

GPU 로컬 실행 참고:

- `WHISPER_DEVICE=cuda`, `WHISPER_COMPUTE_TYPE=float16` 로 실행하려면 NVIDIA CUDA/cuDNN 런타임이 필요합니다.
- 권장 설치 링크:
  - CUDA Toolkit 12.9.1: https://developer.nvidia.com/cuda-12-9-1-download-archive
  - cuDNN: https://developer.nvidia.com/cudnn
- 로컬/운영 환경에 GPU 런타임이 없으면 `WHISPER_DEVICE=cpu`, `WHISPER_COMPUTE_TYPE=int8` 를 사용합니다.

Swagger:

- `http://127.0.0.1:8000/docs`
- `POST /ai/stt`
- `GET /ai/news`

## 기능 방식

### STT

- `POST /ai/stt` 로 `multipart/form-data` 파일 업로드를 받습니다.
- 업로드 파일은 크기 제한을 검사한 뒤 `stt/uploads/` 에 저장합니다.
- `faster-whisper` 로 음성/영상 파일을 전사해 전체 자막 텍스트를 만듭니다.
- `OPENAI_API_KEY` 가 있으면 OpenAI로 3줄 요약을 생성하고, 없으면 전사 텍스트 기반 fallback 요약을 반환합니다.
- 결과는 `stt/output/` 에 `.txt`, `.json` 으로 저장하고, API 응답에는 파일명, 전사문, 요약 3개, 생성 파일 경로를 포함합니다.
- 현재는 파일 기반 응답 구조이며, 이후 백엔드 DB 저장용 payload 로 확장하기 쉽게 분리되어 있습니다.

### News

- `GET /ai/news?stock=종목명` 형식으로 호출합니다.
- 캐시가 유효하면 SQLite `news/stock_news_cache.db` 에 저장된 결과를 바로 반환합니다.
- 기본 캐시 만료 시간은 `NEWS_CACHE_TTL_MINUTES=30` 분입니다.
- 캐시가 없거나 만료되면 Naver News API를 다시 호출합니다.
- Naver에서는 기본적으로 `NEWS_NAVER_DISPLAY=40` 건을 최신순으로 조회합니다.
- 이 중 최근 `NEWS_RECENT_DAYS=7` 일 기사만 후보로 사용합니다.
- OpenAI가 종목과 직접 관련된 중요 기사만 최대 3건 골라 최종 응답으로 반환합니다.
- 최종 응답 형태는 `stock` 과 `news[]` 이며, 각 기사에는 `title`, `summary`, `sentiment`, `url`, `time` 이 들어갑니다.

News 개선 방향:

- 현재는 유사 기사 제거가 완전하지 않아 제목이나 문장 표현만 조금 다른 같은 이슈 기사가 함께 선택될 수 있습니다.
- 1차 개선은 제목만 보지 말고 `title + description` 기준의 문자열 유사도 비교를 넣어 같은 이슈 기사를 먼저 묶는 방식이 적절합니다.
- 2차 개선은 LLM 프롬프트에 "같은 사건을 다루는 기사는 1건만 남기고, 가장 정보량이 많은 기사만 선택" 규칙을 더 강하게 넣는 방식입니다.
- 3차 개선은 최종 3건을 고를 때 서로 다른 이슈와 서로 다른 출처를 우선하도록 후처리 규칙을 추가하는 방식입니다.
- 품질 기준은 "최종 3건이 서로 다른 사건을 설명하는가"로 두는 것이 좋습니다.

## 주요 환경 변수

- `OPENAI_API_KEY`, `OPENAI_MODEL`: STT 요약과 뉴스 요약/감성 분석에 사용합니다.
- `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET`: 뉴스 검색 API 호출에 사용합니다.
- `WHISPER_MODEL_SIZE`, `WHISPER_DEVICE`, `WHISPER_COMPUTE_TYPE`: STT 모델 로딩 방식을 제어합니다.
- `NEWS_CACHE_TTL_MINUTES`, `NEWS_CACHE_DB_PATH`: 뉴스 캐시 유지 시간과 SQLite 경로를 제어합니다.
