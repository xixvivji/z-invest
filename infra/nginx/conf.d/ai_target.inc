upstream ai_up {
    server ai-blue:8000 weight 1 max_fails=3 fail_timeout=5s;
    server ai-green:8000 weight 0 max_fails=3 fail_timeout=5s;
}

# nginx config uses ai_up to route /ai requests:
# proxy_pass http://ai_up;
