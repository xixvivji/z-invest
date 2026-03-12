FROM python:3.11-slim

WORKDIR /app

# 시스템 의존성 설치 (필요시 추가)
RUN apt-get update && apt-get install -y \
    build-essential \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# 업로드 및 출력 폴더 생성
RUN mkdir -p uploads output

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
