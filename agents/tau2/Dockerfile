# azutaku Agent (tau2)。AgentBeats から --host、--port、--card-url を渡されて起動する
FROM node:24-slim
# ghcr.io のイメージを、このリポジトリにひも付ける (GitHub Actions から置けるようにするため)
LABEL org.opencontainers.image.source=https://github.com/aazutaku/azutaku-agent
LABEL org.opencontainers.image.licenses=MIT
# AgentBeats は curl で生きているかを確かめるので、curl を入れておく
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src src
USER node
EXPOSE 9009
ENTRYPOINT ["node", "src/server.js"]
CMD ["--host", "0.0.0.0", "--port", "9009"]
