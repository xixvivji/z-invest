upstream frontend_up {
    server frontend-blue:8080 weight 1 max_fails=3 fail_timeout=5s;
    server frontend-green:8080 weight 0 max_fails=3 fail_timeout=5s;
}