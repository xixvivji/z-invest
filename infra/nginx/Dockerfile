FROM nginx:stable-alpine

RUN mkdir -p /etc/nginx/conf.d

RUN echo "server 127.0.0.1:8080;" > /etc/nginx/conf.d/backend_target.inc && echo "server 127.0.0.1:80;" > /etc/nginx/conf.d/frontend_target.inc

COPY nginx.conf /etc/nginx/nginx.conf