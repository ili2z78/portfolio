FROM node:26-alpine
ENV NODE_ENV=production
WORKDIR /app

# Les dépendances d'abord : cette couche reste en cache tant que package*.json ne change pas
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# Seul dossier où l'API écrit (questions sans réponse)
RUN mkdir logs && chown node:node logs

# Utilisateur sans droits, fourni par l'image Node
USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=20s --start-interval=2s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "index.js"]
