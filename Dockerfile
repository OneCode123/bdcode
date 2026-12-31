FROM alpine:3.19 AS downloader

WORKDIR /app
COPY dist.zip .
RUN set -ex && sed -i -E 's#https?://(dl-cdn|cdn)\.alpinelinux\.org/(alpine/)?#https://mirrors.aliyun.com/alpine/#g' /etc/apk/repositories && apk add --no-cache unzip && unzip -o dist.zip

# 固定 Alpine 小版本，避免上游滚动升级导致构建环境漂移
FROM python:3.12-alpine3.25
ARG TARGETARCH
ARG TARGETVARIANT

ENV OJ_ENV production
WORKDIR /app

COPY ./deploy/requirements.txt /app/deploy/
# psycopg2: libpg-dev
# pillow: libjpeg-turbo-dev zlib-dev freetype-dev
RUN --mount=type=cache,target=/etc/apk/cache,id=apk-cahce-$TARGETARCH$TARGETVARIANT-final \
    --mount=type=cache,target=/root/.cache/pip,id=pip-cahce-$TARGETARCH$TARGETVARIANT-final \
    <<EOS
set -ex
sed -i -E 's#https?://(dl-cdn|cdn)\.alpinelinux\.org/(alpine/)?#https://mirrors.aliyun.com/alpine/#g' /etc/apk/repositories && apk add --no-cache gcc libc-dev python3-dev libpq libpq-dev libjpeg-turbo libjpeg-turbo-dev zlib zlib-dev freetype freetype-dev supervisor openssl nginx curl unzip
pip install -r /app/deploy/requirements.txt -i https://mirrors.aliyun.com/pypi/simple/
apk del gcc libc-dev python3-dev libpq-dev libjpeg-turbo-dev zlib-dev freetype-dev
EOS

COPY ./ /app/
COPY --from=downloader --link /app/dist/ /app/dist/
RUN chmod -R u=rwX,go=rX ./ && chmod +x ./deploy/entrypoint.sh

HEALTHCHECK --interval=5s CMD [ "/usr/local/bin/python3", "/app/deploy/health_check.py" ]
EXPOSE 8000
ENTRYPOINT [ "/app/deploy/entrypoint.sh" ]
