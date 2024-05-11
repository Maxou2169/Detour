#!/bin/bash

service nginx stop
service nginx start

cd /frontend && npx next start &
cd /backend/detour && pipenv run gunicorn --workers=8 detour.wsgi