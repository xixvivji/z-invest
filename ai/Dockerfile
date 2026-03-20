FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y     build-essential     ffmpeg      curl     && rm -rf /var/lib/apt/lists/*

COPY requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt

COPY . /app/ai

RUN mkdir -p /app/ai/stt/uploads /app/ai/stt/output

EXPOSE 8000

CMD ["uvicorn", "ai.main:app", "--host", "0.0.0.0", "--port", "8000"]
