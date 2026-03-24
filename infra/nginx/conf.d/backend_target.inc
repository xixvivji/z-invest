upstream backend_up {
    server backend-blue:8080 weight 1 max_fails=3 fail_timeout=5s;
    server backend-green:8080 weight 0 max_fails=3 fail_timeout=5s;
}

# nginx config uses backend_up to route /api requests:
# proxy_pass http://backend_up;
