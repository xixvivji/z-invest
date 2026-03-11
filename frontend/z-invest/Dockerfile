# Runtime Stage
FROM nginx:stable-alpine

# 빌드 산출물을 복사 (Vite의 기본 dist 폴더)
COPY dist/ /usr/share/nginx/html/

# 커스텀 Nginx 설정 복사
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
